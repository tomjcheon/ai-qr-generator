import { useState, useRef } from 'react'
import { QRCodeCanvas } from 'qrcode.react'

const SIZE_OPTIONS = [
  { value: 128, label: 'Small (128px)' },
  { value: 256, label: 'Medium (256px)' },
  { value: 512, label: 'Large (512px)' },
]

const ERROR_CORRECTION_OPTIONS = [
  { value: 'L', label: 'Low (7%)' },
  { value: 'M', label: 'Medium (15%)' },
  { value: 'Q', label: 'Quartile (25%)' },
  { value: 'H', label: 'High (30%)' },
]

const WIFI_ENCRYPTION_OPTIONS = [
  { value: 'WPA', label: 'WPA/WPA2/WPA3' },
  { value: 'WEP', label: 'WEP' },
  { value: 'nopass', label: 'None (Open)' },
]

function escapeWifiString(str) {
  return str.replace(/[\\;,:\"]/g, '\\$&')
}

function generateWifiQRString(ssid, password, encryption, hidden) {
  const escapedSsid = escapeWifiString(ssid)
  const escapedPassword = escapeWifiString(password)
  let result = `WIFI:T:${encryption};S:${escapedSsid};`
  if (encryption !== 'nopass') {
    result += `P:${escapedPassword};`
  }
  if (hidden) {
    result += 'H:true;'
  }
  result += ';'
  return result
}

function QRGenerator() {
  const [mode, setMode] = useState('text')
  const [text, setText] = useState('')
  const [wifiSsid, setWifiSsid] = useState('')
  const [wifiPassword, setWifiPassword] = useState('')
  const [wifiEncryption, setWifiEncryption] = useState('WPA')
  const [wifiHidden, setWifiHidden] = useState(false)
  const [size, setSize] = useState(256)
  const [errorLevel, setErrorLevel] = useState('M')
  const qrRef = useRef(null)

  const qrValue = mode === 'text'
    ? text
    : generateWifiQRString(wifiSsid, wifiPassword, wifiEncryption, wifiHidden)

  const hasValue = mode === 'text' ? text : wifiSsid

  const handleDownload = () => {
    const canvas = qrRef.current?.querySelector('canvas')
    if (!canvas) return

    const url = canvas.toDataURL('image/png')
    const link = document.createElement('a')
    link.href = url
    link.download = 'qrcode.png'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div className="qr-generator">
      <div className="mode-selector">
        <button
          className={`mode-btn ${mode === 'text' ? 'active' : ''}`}
          onClick={() => setMode('text')}
        >
          Text / URL
        </button>
        <button
          className={`mode-btn ${mode === 'wifi' ? 'active' : ''}`}
          onClick={() => setMode('wifi')}
        >
          WiFi
        </button>
      </div>

      {mode === 'text' ? (
        <div className="input-group">
          <label htmlFor="qr-input">Enter text or URL</label>
          <input
            id="qr-input"
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="https://example.com"
          />
        </div>
      ) : (
        <div className="wifi-inputs">
          <div className="input-group">
            <label htmlFor="wifi-ssid">Network Name (SSID)</label>
            <input
              id="wifi-ssid"
              type="text"
              value={wifiSsid}
              onChange={(e) => setWifiSsid(e.target.value)}
              placeholder="MyWiFiNetwork"
            />
          </div>
          <div className="input-group">
            <label htmlFor="wifi-encryption">Security</label>
            <select
              id="wifi-encryption"
              value={wifiEncryption}
              onChange={(e) => setWifiEncryption(e.target.value)}
            >
              {WIFI_ENCRYPTION_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          {wifiEncryption !== 'nopass' && (
            <div className="input-group">
              <label htmlFor="wifi-password">Password</label>
              <input
                id="wifi-password"
                type="password"
                value={wifiPassword}
                onChange={(e) => setWifiPassword(e.target.value)}
                placeholder="Enter WiFi password"
              />
            </div>
          )}
          <div className="checkbox-group">
            <input
              id="wifi-hidden"
              type="checkbox"
              checked={wifiHidden}
              onChange={(e) => setWifiHidden(e.target.checked)}
            />
            <label htmlFor="wifi-hidden">Hidden Network</label>
          </div>
        </div>
      )}

      <div className="options">
        <div className="option-group">
          <label htmlFor="size-select">Size</label>
          <select
            id="size-select"
            value={size}
            onChange={(e) => setSize(Number(e.target.value))}
          >
            {SIZE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="option-group">
          <label htmlFor="error-select">Error Correction</label>
          <select
            id="error-select"
            value={errorLevel}
            onChange={(e) => setErrorLevel(e.target.value)}
          >
            {ERROR_CORRECTION_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="qr-display" ref={qrRef}>
        {hasValue ? (
          <QRCodeCanvas
            value={qrValue}
            size={size}
            level={errorLevel}
            includeMargin={true}
          />
        ) : (
          <div className="placeholder">
            {mode === 'text'
              ? 'Enter text above to generate QR code'
              : 'Enter WiFi details to generate QR code'}
          </div>
        )}
      </div>

      <button
        className="download-btn"
        onClick={handleDownload}
        disabled={!hasValue}
      >
        Download PNG
      </button>
    </div>
  )
}

export default QRGenerator
