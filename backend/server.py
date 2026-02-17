from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone
from emergentintegrations.llm.chat import LlmChat, UserMessage
from web3 import Web3
import json
import hashlib
import re

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Web3 connection (public RPC)
w3 = Web3(Web3.HTTPProvider('https://ethereum-rpc.publicnode.com'))

# Create the main app
app = FastAPI()
api_router = APIRouter(prefix="/api")

# Load environment
EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY')

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# ============ MODELS ============

class WalletConnectRequest(BaseModel):
    address: str

class WalletProfile(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    address: str
    health_score: float = 100.0
    total_approvals: int = 0
    risk_transactions: int = 0
    first_seen: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    last_updated: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class TransactionAnalyzeRequest(BaseModel):
    from_address: str
    to_address: str
    data: Optional[str] = "0x"
    value: Optional[str] = "0"
    chain_id: int = 1

class RiskAnalysis(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    transaction_hash: Optional[str] = None
    from_address: str
    to_address: str
    risk_score: float
    threat_level: str
    technical_explanation: str
    beginner_explanation: str
    confidence: float
    detected_threats: List[str]
    contract_age_days: Optional[int] = None
    is_verified: Optional[bool] = None
    function_signature: Optional[str] = None
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ApprovalRecord(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    wallet_address: str
    spender_address: str
    token_address: str
    token_name: Optional[str] = "Unknown Token"
    is_unlimited: bool = False
    amount: Optional[str] = None
    risk_level: str = "medium"
    detected_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    revoked: bool = False

class RevokeApprovalRequest(BaseModel):
    approval_id: str

# ============ HELPER FUNCTIONS ============

def decode_function_signature(data: str) -> Optional[str]:
    """Extract function signature from transaction data"""
    if not data or data == "0x" or len(data) < 10:
        return None
    
    function_selector = data[:10]
    
    # Common dangerous function signatures
    dangerous_functions = {
        "0x095ea7b3": "approve(address,uint256)",
        "0xa22cb465": "setApprovalForAll(address,bool)",
        "0x23b872dd": "transferFrom(address,address,uint256)",
        "0xd505accf": "permit(address,address,uint256,uint256,uint8,bytes32,bytes32)",
        "0x42842e0e": "safeTransferFrom(address,address,uint256)",
        "0xb88d4fde": "safeTransferFrom(address,address,uint256,bytes)",
        "0x5c19a95c": "delegate(address)",
    }
    
    return dangerous_functions.get(function_selector, f"Unknown({function_selector})")

def calculate_risk_score(
    function_sig: Optional[str],
    contract_age_days: Optional[int],
    is_verified: bool,
    to_address: str
) -> tuple[float, str, List[str]]:
    """Calculate risk score based on multiple factors"""
    risk_score = 0.0
    threats = []
    
    # Function signature risk
    if function_sig:
        if "approve" in function_sig.lower():
            risk_score += 40
            threats.append("Token approval detected")
        if "setApprovalForAll" in function_sig:
            risk_score += 50
            threats.append("Unlimited NFT approval detected")
        if "permit" in function_sig:
            risk_score += 45
            threats.append("Gasless permit signature detected")
        if "delegate" in function_sig:
            risk_score += 35
            threats.append("Delegation detected")
    
    # Contract age risk
    if contract_age_days is not None:
        if contract_age_days < 7:
            risk_score += 30
            threats.append(f"Very new contract ({contract_age_days} days old)")
        elif contract_age_days < 30:
            risk_score += 15
            threats.append(f"Recently deployed contract ({contract_age_days} days)")
    
    # Verification risk
    if not is_verified and contract_age_days is not None:
        risk_score += 20
        threats.append("Unverified contract source code")
    
    # Normalize to 0-100
    risk_score = min(risk_score, 100)
    
    # Determine threat level
    if risk_score >= 75:
        threat_level = "CRITICAL"
    elif risk_score >= 50:
        threat_level = "HIGH"
    elif risk_score >= 25:
        threat_level = "MEDIUM"
    else:
        threat_level = "LOW"
    
    return risk_score, threat_level, threats

async def get_contract_info(address: str) -> Dict[str, Any]:
    """Get contract information from blockchain"""
    try:
        code = w3.eth.get_code(Web3.to_checksum_address(address))
        is_contract = len(code) > 0
        
        if not is_contract:
            return {
                "is_contract": False,
                "age_days": None,
                "is_verified": False
            }
        
        # For MVP, we'll use simplified verification
        # In production, integrate with Etherscan API
        return {
            "is_contract": True,
            "age_days": 100,  # Mock data for MVP
            "is_verified": False  # Conservative default
        }
    except Exception as e:
        logger.error(f"Error getting contract info: {e}")
        return {
            "is_contract": False,
            "age_days": None,
            "is_verified": False
        }

async def ai_analyze_transaction(analysis_data: Dict[str, Any]) -> Dict[str, str]:
    """Use AI to generate human-readable explanations"""
    try:
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"tx-analysis-{uuid.uuid4()}",
            system_message="You are an expert Web3 security analyst. Analyze transactions and explain risks clearly."
        ).with_model("openai", "gpt-5.2")
        
        prompt = f"""Analyze this Web3 transaction:
        
From: {analysis_data['from_address']}
To: {analysis_data['to_address']}
Function: {analysis_data.get('function_signature', 'Unknown')}
Detected Threats: {', '.join(analysis_data['threats'])}
Risk Score: {analysis_data['risk_score']}/100
Threat Level: {analysis_data['threat_level']}

Provide:
1. Technical explanation (2-3 sentences for security experts)
2. Beginner explanation (simple terms, explain what could happen)

Format as JSON:
{{
  "technical": "...",
  "beginner": "..."
}}"""
        
        message = UserMessage(text=prompt)
        response = await chat.send_message(message)
        
        # Parse JSON from response
        try:
            parsed = json.loads(response)
            return {
                "technical": parsed.get("technical", "Technical analysis unavailable"),
                "beginner": parsed.get("beginner", "This transaction may pose security risks")
            }
        except:
            # Fallback if AI doesn't return JSON
            return {
                "technical": response[:200] if len(response) > 200 else response,
                "beginner": "This transaction requires careful review before signing."
            }
    
    except Exception as e:
        logger.error(f"AI analysis error: {e}")
        return {
            "technical": f"Detected threats: {', '.join(analysis_data['threats'])}",
            "beginner": "⚠️ This transaction may be risky. Please review carefully before signing."
        }

# ============ API ROUTES ============

@api_router.get("/")
async def root():
    return {"message": "Sentinel Wallet Firewall API", "status": "active"}

@api_router.post("/wallet/connect", response_model=WalletProfile)
async def connect_wallet(request: WalletConnectRequest):
    """Connect a wallet and get/create profile"""
    try:
        address = request.address.lower()
        
        # Check if wallet exists
        existing = await db.wallet_profiles.find_one({"address": address}, {"_id": 0})
        
        if existing:
            if isinstance(existing.get('first_seen'), str):
                existing['first_seen'] = datetime.fromisoformat(existing['first_seen'])
            if isinstance(existing.get('last_updated'), str):
                existing['last_updated'] = datetime.fromisoformat(existing['last_updated'])
            return WalletProfile(**existing)
        
        # Create new profile
        profile = WalletProfile(address=address)
        profile_dict = profile.model_dump()
        profile_dict['first_seen'] = profile_dict['first_seen'].isoformat()
        profile_dict['last_updated'] = profile_dict['last_updated'].isoformat()
        
        await db.wallet_profiles.insert_one(profile_dict)
        return profile
    
    except Exception as e:
        logger.error(f"Error connecting wallet: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/transaction/analyze", response_model=RiskAnalysis)
async def analyze_transaction(request: TransactionAnalyzeRequest):
    """Analyze a transaction for security risks - MAIN FIREWALL"""
    try:
        # Get function signature
        function_sig = decode_function_signature(request.data)
        
        # Get contract info
        contract_info = await get_contract_info(request.to_address)
        
        # Calculate risk score
        risk_score, threat_level, threats = calculate_risk_score(
            function_sig,
            contract_info.get('age_days'),
            contract_info.get('is_verified', False),
            request.to_address
        )
        
        # Prepare data for AI analysis
        analysis_data = {
            'from_address': request.from_address,
            'to_address': request.to_address,
            'function_signature': function_sig,
            'risk_score': risk_score,
            'threat_level': threat_level,
            'threats': threats
        }
        
        # Get AI explanations
        explanations = await ai_analyze_transaction(analysis_data)
        
        # Create analysis record
        analysis = RiskAnalysis(
            from_address=request.from_address.lower(),
            to_address=request.to_address.lower(),
            risk_score=risk_score,
            threat_level=threat_level,
            technical_explanation=explanations['technical'],
            beginner_explanation=explanations['beginner'],
            confidence=0.85,
            detected_threats=threats,
            contract_age_days=contract_info.get('age_days'),
            is_verified=contract_info.get('is_verified'),
            function_signature=function_sig
        )
        
        # Save to database
        analysis_dict = analysis.model_dump()
        analysis_dict['timestamp'] = analysis_dict['timestamp'].isoformat()
        await db.risk_analyses.insert_one(analysis_dict)
        
        # Update wallet profile
        await db.wallet_profiles.update_one(
            {"address": request.from_address.lower()},
            {
                "$inc": {"risk_transactions": 1 if risk_score > 50 else 0},
                "$set": {"last_updated": datetime.now(timezone.utc).isoformat()}
            }
        )
        
        # If approval detected, save it
        if function_sig and "approve" in function_sig.lower():
            approval = ApprovalRecord(
                wallet_address=request.from_address.lower(),
                spender_address=request.to_address.lower(),
                token_address=request.to_address.lower(),
                is_unlimited=True if "uint256(-1)" in request.data or "ffffffffff" in request.data.lower() else False,
                risk_level=threat_level.lower()
            )
            approval_dict = approval.model_dump()
            approval_dict['detected_at'] = approval_dict['detected_at'].isoformat()
            await db.approvals.insert_one(approval_dict)
        
        return analysis
    
    except Exception as e:
        logger.error(f"Error analyzing transaction: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/wallet/{address}/health")
async def get_wallet_health(address: str):
    """Get wallet health score"""
    try:
        profile = await db.wallet_profiles.find_one({"address": address.lower()}, {"_id": 0})
        
        if not profile:
            return {"health_score": 100.0, "status": "new"}
        
        return {
            "health_score": profile.get('health_score', 100.0),
            "total_approvals": profile.get('total_approvals', 0),
            "risk_transactions": profile.get('risk_transactions', 0),
            "status": "active"
        }
    
    except Exception as e:
        logger.error(f"Error getting wallet health: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/approvals/{address}", response_model=List[ApprovalRecord])
async def get_approvals(address: str):
    """Get all active approvals for a wallet"""
    try:
        approvals = await db.approvals.find(
            {"wallet_address": address.lower(), "revoked": False},
            {"_id": 0}
        ).to_list(100)
        
        for approval in approvals:
            if isinstance(approval.get('detected_at'), str):
                approval['detected_at'] = datetime.fromisoformat(approval['detected_at'])
        
        return approvals
    
    except Exception as e:
        logger.error(f"Error getting approvals: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/approvals/revoke")
async def revoke_approval(request: RevokeApprovalRequest):
    """Mark an approval as revoked"""
    try:
        result = await db.approvals.update_one(
            {"id": request.approval_id},
            {"$set": {"revoked": True}}
        )
        
        if result.modified_count == 0:
            raise HTTPException(status_code=404, detail="Approval not found")
        
        return {"status": "revoked", "approval_id": request.approval_id}
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error revoking approval: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/history/{address}", response_model=List[RiskAnalysis])
async def get_transaction_history(address: str, limit: int = 50):
    """Get transaction analysis history for a wallet"""
    try:
        analyses = await db.risk_analyses.find(
            {"from_address": address.lower()},
            {"_id": 0}
        ).sort("timestamp", -1).limit(limit).to_list(limit)
        
        for analysis in analyses:
            if isinstance(analysis.get('timestamp'), str):
                analysis['timestamp'] = datetime.fromisoformat(analysis['timestamp'])
        
        return analyses
    
    except Exception as e:
        logger.error(f"Error getting history: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/stats/global")
async def get_global_stats():
    """Get global threat statistics"""
    try:
        total_analyses = await db.risk_analyses.count_documents({})
        critical_threats = await db.risk_analyses.count_documents({"threat_level": "CRITICAL"})
        high_threats = await db.risk_analyses.count_documents({"threat_level": "HIGH"})
        active_wallets = await db.wallet_profiles.count_documents({})
        
        return {
            "total_analyses": total_analyses,
            "critical_threats": critical_threats,
            "high_threats": high_threats,
            "active_wallets": active_wallets,
            "threats_blocked": critical_threats + high_threats
        }
    
    except Exception as e:
        logger.error(f"Error getting global stats: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# Include router
app.include_router(api_router)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()