import { useState } from 'react'

function Tools(): React.JSX.Element {
  const [textInput, setTextInput] = useState('')
  const [textOutput, setTextOutput] = useState('')
  const [base64Input, setBase64Input] = useState('')
  const [base64Output, setBase64Output] = useState('')
  const [jsonInput, setJsonInput] = useState('')
  const [jsonOutput, setJsonOutput] = useState('')
  const [jsonError, setJsonError] = useState('')

  const handleTextTransform = (action: 'upper' | 'lower' | 'reverse' | 'clear') => {
    let result = textInput
    switch (action) {
      case 'upper':
        result = textInput.toUpperCase()
        break
      case 'lower':
        result = textInput.toLowerCase()
        break
      case 'reverse':
        result = textInput.split('').reverse().join('')
        break
      case 'clear':
        setTextInput('')
        setTextOutput('')
        return
    }
    setTextOutput(result)
  }

  const handleBase64Encode = () => {
    try {
      const encoded = btoa(unescape(encodeURIComponent(base64Input)))
      setBase64Output(encoded)
    } catch (error) {
      setBase64Output('Lỗi: Không thể mã hóa')
    }
  }

  const handleBase64Decode = () => {
    try {
      const decoded = decodeURIComponent(escape(atob(base64Input)))
      setBase64Output(decoded)
    } catch (error) {
      setBase64Output('Lỗi: Không thể giải mã')
    }
  }

  const handleJsonFormat = () => {
    try {
      const parsed = JSON.parse(jsonInput)
      setJsonOutput(JSON.stringify(parsed, null, 2))
      setJsonError('')
    } catch (error) {
      setJsonError('Lỗi: JSON không hợp lệ')
      setJsonOutput('')
    }
  }

  const handleJsonMinify = () => {
    try {
      const parsed = JSON.parse(jsonInput)
      setJsonOutput(JSON.stringify(parsed))
      setJsonError('')
    } catch (error) {
      setJsonError('Lỗi: JSON không hợp lệ')
      setJsonOutput('')
    }
  }

  return (
    <div className="page-content">
      <div className="page-header">
        <h1>Công cụ tiện ích</h1>
        <p>Các công cụ hỗ trợ xử lý văn bản và dữ liệu</p>
      </div>

      <div className="page-sections">
        <div className="section">
          <h2>Xử lý văn bản</h2>
          <div className="tool-container">
            <div className="tool-input-group">
              <label>Nhập văn bản:</label>
              <textarea
                className="tool-textarea"
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder="Nhập văn bản cần xử lý..."
                rows={4}
              />
            </div>
            <div className="tool-actions">
              <button className="btn btn-primary" onClick={() => handleTextTransform('upper')}>
                CHỮ HOA
              </button>
              <button className="btn btn-primary" onClick={() => handleTextTransform('lower')}>
                chữ thường
              </button>
              <button className="btn btn-primary" onClick={() => handleTextTransform('reverse')}>
                Đảo ngược
              </button>
              <button className="btn btn-secondary" onClick={() => handleTextTransform('clear')}>
                Xóa
              </button>
            </div>
            {textOutput && (
              <div className="tool-output-group">
                <label>Kết quả:</label>
                <textarea className="tool-textarea" value={textOutput} readOnly rows={4} />
              </div>
            )}
          </div>
        </div>

        <div className="section">
          <h2>Base64 Encode/Decode</h2>
          <div className="tool-container">
            <div className="tool-input-group">
              <label>Nhập dữ liệu:</label>
              <textarea
                className="tool-textarea"
                value={base64Input}
                onChange={(e) => setBase64Input(e.target.value)}
                placeholder="Nhập văn bản hoặc base64..."
                rows={4}
              />
            </div>
            <div className="tool-actions">
              <button className="btn btn-primary" onClick={handleBase64Encode}>
                Mã hóa Base64
              </button>
              <button className="btn btn-primary" onClick={handleBase64Decode}>
                Giải mã Base64
              </button>
              <button
                className="btn btn-secondary"
                onClick={() => {
                  setBase64Input('')
                  setBase64Output('')
                }}
              >
                Xóa
              </button>
            </div>
            {base64Output && (
              <div className="tool-output-group">
                <label>Kết quả:</label>
                <textarea className="tool-textarea" value={base64Output} readOnly rows={4} />
              </div>
            )}
          </div>
        </div>

        <div className="section">
          <h2>JSON Formatter</h2>
          <div className="tool-container">
            <div className="tool-input-group">
              <label>Nhập JSON:</label>
              <textarea
                className="tool-textarea"
                value={jsonInput}
                onChange={(e) => setJsonInput(e.target.value)}
                placeholder='{"key": "value"}'
                rows={6}
              />
            </div>
            <div className="tool-actions">
              <button className="btn btn-primary" onClick={handleJsonFormat}>
                Định dạng đẹp
              </button>
              <button className="btn btn-primary" onClick={handleJsonMinify}>
                Nén JSON
              </button>
              <button
                className="btn btn-secondary"
                onClick={() => {
                  setJsonInput('')
                  setJsonOutput('')
                  setJsonError('')
                }}
              >
                Xóa
              </button>
            </div>
            {jsonError && <div className="tool-error">{jsonError}</div>}
            {jsonOutput && (
              <div className="tool-output-group">
                <label>Kết quả:</label>
                <textarea className="tool-textarea" value={jsonOutput} readOnly rows={8} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Tools

