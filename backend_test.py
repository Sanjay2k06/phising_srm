import requests
import sys
import json
from datetime import datetime

class SentinelAPITester:
    def __init__(self, base_url="https://firewall-fortress.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def run_test(self, name, method, endpoint, expected_status, data=None, timeout=10):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}" if not endpoint.startswith('http') else endpoint
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=timeout)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=timeout)

            success = response.status_code == expected_status
            
            result = {
                "test_name": name,
                "endpoint": endpoint,
                "method": method,
                "expected_status": expected_status,
                "actual_status": response.status_code,
                "success": success,
                "response_time": response.elapsed.total_seconds(),
                "timestamp": datetime.now().isoformat()
            }

            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    result["response_data"] = response_data
                    if name == "API Health Check":
                        print(f"   Message: {response_data.get('message', 'N/A')}")
                    elif name == "Transaction Analysis":
                        print(f"   Risk Score: {response_data.get('risk_score', 'N/A')}")
                        print(f"   Threat Level: {response_data.get('threat_level', 'N/A')}")
                except:
                    print(f"   Response: {response.text[:100]}...")
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_detail = response.json().get('detail', response.text)
                    print(f"   Error: {error_detail}")
                    result["error_detail"] = error_detail
                except:
                    print(f"   Response: {response.text[:200]}...")
                    result["error_detail"] = response.text[:200]

            self.test_results.append(result)
            return success, response.json() if response.headers.get('content-type', '').startswith('application/json') else response.text

        except requests.exceptions.Timeout:
            print(f"❌ Failed - Request timeout after {timeout} seconds")
            result = {
                "test_name": name,
                "endpoint": endpoint,
                "success": False,
                "error_detail": f"Request timeout after {timeout} seconds",
                "timestamp": datetime.now().isoformat()
            }
            self.test_results.append(result)
            return False, {"error": "timeout"}
        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            result = {
                "test_name": name,
                "endpoint": endpoint,
                "success": False,
                "error_detail": str(e),
                "timestamp": datetime.now().isoformat()
            }
            self.test_results.append(result)
            return False, {"error": str(e)}

    def test_health_check(self):
        """Test API health check endpoint"""
        return self.run_test(
            "API Health Check",
            "GET",
            "",  # Root endpoint
            200
        )

    def test_transaction_analysis(self):
        """Test transaction analysis endpoint with risky approval"""
        test_tx_data = {
            "from_address": "0x742d35Cc6634C0532925a3b8D24aD3e7C9293C60",
            "to_address": "0x1234567890123456789012345678901234567890",
            "data": "0x095ea7b30000000000000000000000001234567890123456789012345678901234567890ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff",
            "value": "0",
            "chain_id": 1
        }
        
        return self.run_test(
            "Transaction Analysis",
            "POST",
            "transaction/analyze",
            200,
            data=test_tx_data,
            timeout=30  # AI analysis may take longer
        )

    def test_wallet_health(self):
        """Test wallet health endpoint"""
        test_address = "0x742d35Cc6634C0532925a3b8D24aD3e7C9293C60"
        return self.run_test(
            "Wallet Health Check",
            "GET",
            f"wallet/{test_address}/health",
            200
        )

    def test_wallet_connect(self):
        """Test wallet connect endpoint"""
        test_data = {
            "address": "0x742d35Cc6634C0532925a3b8D24aD3e7C9293C60"
        }
        
        return self.run_test(
            "Wallet Connect",
            "POST",
            "wallet/connect",
            200,
            data=test_data
        )

    def test_global_stats(self):
        """Test global stats endpoint"""
        return self.run_test(
            "Global Stats",
            "GET",
            "stats/global",
            200
        )

def main():
    print("🔥 SENTINEL Wallet Firewall API Testing")
    print("=" * 50)
    
    # Initialize tester
    tester = SentinelAPITester()
    
    # Run core tests
    print("\n📋 Testing Core API Endpoints...")
    
    # Test 1: API Health Check
    health_success, _ = tester.test_health_check()
    
    # Test 2: Wallet Connect
    connect_success, _ = tester.test_wallet_connect()
    
    # Test 3: Wallet Health
    wallet_health_success, _ = tester.test_wallet_health()
    
    # Test 4: Transaction Analysis (main feature)
    analysis_success, _ = tester.test_transaction_analysis()
    
    # Test 5: Global Stats
    stats_success, _ = tester.test_global_stats()
    
    # Print final results
    print(f"\n📊 Test Results Summary")
    print("=" * 50)
    print(f"Tests Run: {tester.tests_run}")
    print(f"Tests Passed: {tester.tests_passed}")
    print(f"Success Rate: {(tester.tests_passed/tester.tests_run)*100:.1f}%")
    
    # Critical endpoints that must work
    critical_tests = [
        ("API Health Check", health_success),
        ("Transaction Analysis", analysis_success),
        ("Wallet Health Check", wallet_health_success)
    ]
    
    failed_critical = [name for name, success in critical_tests if not success]
    
    if failed_critical:
        print(f"\n❌ CRITICAL FAILURES: {', '.join(failed_critical)}")
        print("These core features must be working for the firewall to function properly.")
        return 1
    else:
        print(f"\n✅ All critical endpoints are working!")
    
    # Save detailed results for reference
    with open("/app/backend_test_results.json", "w") as f:
        json.dump({
            "summary": {
                "tests_run": tester.tests_run,
                "tests_passed": tester.tests_passed,
                "success_rate": (tester.tests_passed/tester.tests_run)*100,
                "timestamp": datetime.now().isoformat()
            },
            "results": tester.test_results
        }, f, indent=2)
    
    return 0 if tester.tests_passed == tester.tests_run else 1

if __name__ == "__main__":
    sys.exit(main())