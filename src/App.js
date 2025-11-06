import React, { useState, useEffect } from 'react';
import { Wallet, Send, RefreshCw, AlertCircle, CheckCircle } from 'lucide-react';

function App() {
  const [account, setAccount] = useState('');
  const [balance, setBalance] = useState('');
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  // Check if MetaMask is installed
  const isMetaMaskInstalled = () => {
    return typeof window.ethereum !== 'undefined';
  };

  // Connect to MetaMask
  const connectWallet = async () => {
    if (!isMetaMaskInstalled()) {
      setMessage({ 
        text: 'Please install MetaMask extension!', 
        type: 'error' 
      });
      return;
    }

    try {
      setLoading(true);
      // Request account access
      const accounts = await window.ethereum.request({ 
        method: 'eth_requestAccounts' 
      });
      setAccount(accounts[0]);
      setMessage({ 
        text: 'Wallet connected successfully!', 
        type: 'success' 
      });
      // Fetch balance after connecting
      fetchBalance(accounts[0]);
    } catch (error) {
      setMessage({ 
        text: `Error: ${error.message}`, 
        type: 'error' 
      });
    } finally {
      setLoading(false);
    }
  };

  // Fetch balance
  const fetchBalance = async (address = account) => {
    if (!address) return;

    try {
      setLoading(true);
      // Get balance in Wei (smallest unit)
      const balanceWei = await window.ethereum.request({
        method: 'eth_getBalance',
        params: [address, 'latest']
      });
      // Convert Wei to ETH (1 ETH = 10^18 Wei)
      const balanceEth = parseInt(balanceWei, 16) / Math.pow(10, 18);
      setBalance(balanceEth.toFixed(4));
    } catch (error) {
      setMessage({ 
        text: `Error fetching balance: ${error.message}`, 
        type: 'error' 
      });
    } finally {
      setLoading(false);
    }
  };

  // Send transaction
  const sendTransaction = async () => {
    if (!recipient || !amount) {
      setMessage({ 
        text: 'Please fill in all fields', 
        type: 'error' 
      });
      return;
    }

    try {
      setLoading(true);
      // Convert ETH to Wei (hexadecimal)
      const amountWei = '0x' + (parseFloat(amount) * Math.pow(10, 18)).toString(16);

      const txHash = await window.ethereum.request({
        method: 'eth_sendTransaction',
        params: [{
          from: account,
          to: recipient,
          value: amountWei,
          gas: '0x5208', // 21000 in hex (standard for ETH transfer)
        }]
      });

      setMessage({ 
        text: `Transaction sent! Hash: ${txHash.slice(0, 10)}...`, 
        type: 'success' 
      });
      
      // Clear form
      setRecipient('');
      setAmount('');
      
      // Refresh balance after 3 seconds
      setTimeout(() => fetchBalance(), 3000);
    } catch (error) {
      setMessage({ 
        text: `Transaction failed: ${error.message}`, 
        type: 'error' 
      });
    } finally {
      setLoading(false);
    }
  };

  const disconnectWallet = () => {
    // Clear all state
    setAccount('');
    setBalance('');
    setRecipient('');
    setAmount('');
    
    setMessage({ 
      text: 'Wallet disconnected', 
      type: 'success' 
    });

    // Auto-hide message after 3 seconds
    setTimeout(() => {
      setMessage({ text: '', type: '' });
    }, 3000);
  };

  // Listen for account changes
  useEffect(() => {
    if (isMetaMaskInstalled()) {
      window.ethereum.on('accountsChanged', (accounts) => {
        if (accounts.length > 0) {
          setAccount(accounts[0]);
          fetchBalance(accounts[0]);
        } else {
          setAccount('');
          setBalance('');
        }
      });
    }
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <Wallet className="w-16 h-16 text-indigo-600" />
            </div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">
              Ethereum Wallet
            </h1>
            <p className="text-gray-600">
              Connect your MetaMask and manage your ETH
            </p>
          </div>

          {/* Message Display */}
          {message.text && (
            <div className={`mb-6 p-4 rounded-lg flex items-center gap-2 ${
              message.type === 'success' 
                ? 'bg-green-50 text-green-800' 
                : 'bg-red-50 text-red-800'
            }`}>
              {message.type === 'success' ? (
                <CheckCircle className="w-5 h-5" />
              ) : (
                <AlertCircle className="w-5 h-5" />
              )}
              <span className="text-sm">{message.text}</span>
            </div>
          )}

          {/* Connect Wallet Section */}
          {!account ? (
            <div className="text-center">
              <button
                onClick={connectWallet}
                disabled={loading}
                className="bg-indigo-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Connecting...' : 'Connect MetaMask'}
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Account Info */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">Connected Account</p>
                <p className="font-mono text-sm text-gray-800 break-all">
                  {account}
                </p>
              </div>

              {/*<button onClick={disconnectWallet} className="flex items-center gap-2 text-sm bg-red-200 px-8 py-2 rounded-lg text-red-600 hover:text-red-700" > Disconnect </button>*/}

              {/* Balance Section */}
              <div className="bg-indigo-50 p-6 rounded-lg">
                <div className="flex justify-between items-center mb-2">
                  <p className="text-sm text-indigo-600 font-medium">Balance</p>
                  <button
                    onClick={() => fetchBalance()}
                    disabled={loading}
                    className="text-indigo-600 hover:text-indigo-700 disabled:opacity-50"
                  >
                    <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
                  </button>
                </div>
                <p className="text-4xl font-bold text-indigo-900">
                  {balance || '0.0000'} ETH
                </p>
              </div>

              {/* Send Transaction Section */}
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Send className="w-5 h-5" />
                  Send ETH
                </h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Recipient Address
                    </label>
                    <input
                      type="text"
                      value={recipient}
                      onChange={(e) => setRecipient(e.target.value)}
                      placeholder="0x..."
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Amount (ETH)
                    </label>
                    <input
                      type="number"
                      step="0.001"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="0.0"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    />
                  </div>

                  <button
                    onClick={sendTransaction}
                    disabled={loading}
                    className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? 'Processing...' : 'Send Transaction'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Tutorial Note */}
          <div className="mt-8 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <p className="text-sm text-blue-800">
              <strong>💡 Tip:</strong> Make sure you're on a test network (Sepolia) and have test ETH from a faucet. Never use real ETH while learning! </p>
              </div>
        </div>
      </div>
    </div>
  );
}

export default App;