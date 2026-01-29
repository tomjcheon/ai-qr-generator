import QRGenerator from './components/QRGenerator.jsx'
import './App.css'

function App() {
  return (
    <div className="app">
      <header className="header">
        <h1>QR Code Generator</h1>
        <p>Generate QR codes from text or URLs</p>
      </header>
      <main>
        <QRGenerator />
      </main>
    </div>
  )
}

export default App
