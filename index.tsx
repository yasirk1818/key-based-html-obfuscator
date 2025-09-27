import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';

// --- cryptoService logic ---
const obfuscate = (text: string, key: string) => {
  if (!text || !key) return '';
  let obfuscated = [];
  for (let i = 0; i < text.length; i++) {
      obfuscated.push(text.charCodeAt(i) ^ key.charCodeAt(i % key.length));
  }
  return obfuscated.join(',');
};

const deobfuscate = (text: string, key: string) => {
    if (!text || !key) return '';
    const charCodes = text.trim().split(',').map(code => parseInt(code, 10));
    
    if (charCodes.some(isNaN)) {
        throw new Error("Invalid obfuscated data. Contains non-numeric character codes.");
    }
    
    let decrypted = '';
    for (let i = 0; i < charCodes.length; i++) {
        decrypted += String.fromCharCode(charCodes[i] ^ key.charCodeAt(i % key.length));
    }
    return decrypted;
};

// --- App Component ---
const MAGIC_STRING = "_!VERIFY!_";

const LockClosedIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
    <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
  </svg>
);

const KeyIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
    <path fillRule="evenodd" d="M18 8a6 6 0 01-7.743 5.743L10 14l-1 1-1 1H6v2H2v-4l4.257-4.257A6 6 0 1118 8zm-6-4a4 4 0 100 8 4 4 0 000-8z" clipRule="evenodd" />
  </svg>
);

const ClipboardIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
    </svg>
);

const DownloadIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
    </svg>
);

const App = () => {
    const [input, setInput] = React.useState('<h1>Hello World!</h1>\n<p>This is a sample HTML.</p>');
    const [output, setOutput] = React.useState('');
    const [key, setKey] = React.useState('');
    const [error, setError] = React.useState('');
    const [toastMessage, setToastMessage] = React.useState('');
    const [isObfuscated, setIsObfuscated] = React.useState(false);

    const showToast = React.useCallback((message: string) => {
        setToastMessage(message);
        setTimeout(() => {
            setToastMessage('');
        }, 3000);
    }, []);

    const handleObfuscate = React.useCallback(() => {
        if (!input) {
            setError('Please provide HTML code to obfuscate.');
            return;
        }
        if (!key) {
            setError('A secret key is required to obfuscate.');
            return;
        }

        setError('');
        const contentToObfuscate = MAGIC_STRING + input;
        const obfuscatedContent = obfuscate(contentToObfuscate, key);

        const pageTemplate = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Protected Content</title>
</head>
<body>
    <noscript>You need to enable JavaScript to view this content.</noscript>
    <script>
        const secretKey = '${key}';
        const obfuscatedContent = '${obfuscatedContent}';
        const MAGIC_STRING = "${MAGIC_STRING}";

        const deobfuscate = (text, key) => {
            if (!text || !key) return '';
            try {
                const charCodes = text.split(',').map(code => parseInt(code, 10));
                let decrypted = '';
                for (let i = 0; i < charCodes.length; i++) {
                    decrypted += String.fromCharCode(charCodes[i] ^ key.charCodeAt(i % key.length));
                }
                if (decrypted.startsWith(MAGIC_STRING)) {
                    return decrypted.substring(MAGIC_STRING.length);
                }
                return "<div>Error: Content could not be displayed.</div>";
            } catch (e) {
                console.error("Failed to de-obfuscate content:", e);
                return "<div>Error: Could not display content.</div>";
            }
        };
        
        document.write(deobfuscate(obfuscatedContent, secretKey));
    <\/script>
</body>
</html>`;
        
        setOutput(pageTemplate.trim());
        setIsObfuscated(true);
        showToast('Obfuscation successful!');
    }, [input, key, showToast]);
    
    const handleDeobfuscate = React.useCallback(() => {
        if (!input) {
            setError('Please provide code to de-obfuscate.');
            return;
        }
         if (!key) {
            setError('A secret key is required to de-obfuscate.');
            return;
        }

        let codeToDeobfuscate = '';
        const regex = /const obfuscatedContent = '([^']+)';/;
        const match = input.match(regex);

        if (match && match[1]) {
            codeToDeobfuscate = match[1];
        } else {
            codeToDeobfuscate = input;
        }

        if (!codeToDeobfuscate.trim()) {
            setError('Input does not appear to be a protected HTML file or valid obfuscated code.');
            setOutput('');
            setIsObfuscated(false);
            return;
        }

        try {
            setError('');
            const deobfuscated = deobfuscate(codeToDeobfuscate, key);
            
            if (deobfuscated.startsWith(MAGIC_STRING)) {
                setOutput(deobfuscated.substring(MAGIC_STRING.length));
                setIsObfuscated(false);
                showToast('De-obfuscation successful!');
            } else {
                setError('De-obfuscation failed: The secret key is incorrect.');
                setOutput('');
            }
        } catch (err: any) {
            setError('Failed to de-obfuscate content. The data may be corrupted. Error: ' + err.message);
            setOutput('');
        }
    }, [input, key, showToast]);

    const handleCopy = React.useCallback(() => {
        if (!output) return;
        navigator.clipboard.writeText(output);
        showToast('Copied to clipboard!');
    }, [output, showToast]);

    const handleClear = React.useCallback(() => {
        setInput('');
        setOutput('');
        setKey('');
        setError('');
    }, []);

    const handleDownload = React.useCallback(() => {
        if (!output) return;
        
        const blob = new Blob([output], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'protected-content.html';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }, [output]);

    return (
        <div className="min-h-screen bg-gray-900 text-gray-100">
            {/* Header */}
            <header className="bg-gray-800/50 border-b border-gray-700 py-6">
                <div className="container mx-auto px-4">
                    <h1 className="text-3xl md:text-4xl font-bold text-center bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                        Key-Based HTML Obfuscator
                    </h1>
                    <p className="text-center text-gray-400 mt-2">
                        Protect your HTML content with a secret key
                    </p>
                </div>
            </header>

            <div className="container mx-auto px-4 py-8">
                <main>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                        {/* Input Area */}
                        <div>
                            <label htmlFor="input-area" className="block text-sm font-medium text-gray-300 mb-2">Input (HTML or Obfuscated Code)</label>
                            <textarea
                                id="input-area"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder="Enter HTML or Obfuscated code here..."
                                className="w-full h-80 bg-gray-800 border-2 border-gray-700 rounded-lg p-4 font-mono text-sm text-gray-100 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-colors duration-300"
                            />
                        </div>

                        {/* Output Area */}
                        <div>
                            <div className="flex justify-between items-center mb-2">
                                <label htmlFor="output-area" className="block text-sm font-medium text-gray-300">Output</label>
                                <div className="flex items-center gap-2">
                                    {isObfuscated && output && (
                                        <button
                                            onClick={handleDownload}
                                            className="flex items-center text-sm bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-1 px-3 rounded-md transition-all duration-300"
                                        >
                                            <DownloadIcon />
                                            <span className="ml-2">Download Page</span>
                                        </button>
                                    )}
                                    <button
                                        onClick={handleCopy}
                                        disabled={!output}
                                        className="flex items-center text-sm bg-gray-700 hover:bg-gray-600 disabled:bg-gray-800 disabled:text-gray-500 disabled:cursor-not-allowed text-gray-200 font-semibold py-1 px-3 rounded-md transition-all duration-300"
                                    >
                                        <ClipboardIcon />
                                        <span className="ml-2">Copy</span>
                                    </button>
                                </div>
                            </div>
                            <textarea
                                id="output-area"
                                value={output}
                                readOnly
                                placeholder="Result will appear here..."
                                className="w-full h-80 bg-gray-800 border-2 border-gray-700 rounded-lg p-4 font-mono text-sm text-gray-100 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors duration-300 cursor-text"
                            />
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
                        <div className="max-w-md mx-auto mb-4">
                             <label htmlFor="secret-key" className="block text-sm font-medium text-gray-300 mb-2 text-center">Secret Key (Required)</label>
                             <input
                                id="secret-key"
                                type="password"
                                value={key}
                                onChange={(e) => setKey(e.target.value)}
                                placeholder="Enter your secret key..."
                                className="w-full bg-gray-700 border-2 border-gray-600 rounded-lg p-3 font-mono text-sm text-center text-gray-100 focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors duration-300"
                             />
                        </div>
                        {error && <p className="text-red-400 text-sm text-center mb-4">{error}</p>}
                        <div className="flex flex-wrap justify-center gap-4">
                            <button
                                onClick={handleObfuscate}
                                className="flex items-center justify-center w-full sm:w-auto bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white font-bold py-3 px-8 rounded-lg shadow-lg transform hover:scale-105 transition-all duration-300"
                            >
                                <LockClosedIcon /> Obfuscate
                            </button>
                            <button
                                onClick={handleDeobfuscate}
                                className="flex items-center justify-center w-full sm:w-auto bg-gradient-to-r from-green-500 to-teal-500 hover:from-green-600 hover:to-teal-600 text-white font-bold py-3 px-8 rounded-lg shadow-lg transform hover:scale-105 transition-all duration-300"
                            >
                                <KeyIcon /> De-obfuscate
                            </button>
                             <button
                                onClick={handleClear}
                                className="w-full sm:w-auto bg-gray-600 hover:bg-gray-500 text-white font-bold py-3 px-8 rounded-lg shadow-lg transform hover:scale-105 transition-all duration-300"
                            >
                                Clear
                            </button>
                        </div>
                    </div>
                </main>
            </div>

            {/* Toast Notification */}
            {toastMessage && (
                <div className="fixed bottom-5 right-5 bg-green-500 text-white py-2 px-4 rounded-lg shadow-lg">
                    {toastMessage}
                </div>
            )}
        </div>
    );
};

// --- Mount the App ---
const container = document.getElementById('root');
if (container) {
    const root = ReactDOM.createRoot(container);
    root.render(<App />);
}