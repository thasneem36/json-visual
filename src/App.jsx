import { useState } from 'react'
import Landing from './components/Landing'
import Editor from './components/Editor'

export default function App() {
  const [screen, setScreen]         = useState('landing')
  const [jsonData, setJsonData]     = useState(null)
  const [filename, setFilename]     = useState('untitled.json')
  const [fileHandle, setFileHandle] = useState(null)

  // handle is undefined for drag-drop / paste / example (no FS API handle)
  const handleLoad = (data, name, handle = null) => {
    setJsonData(data)
    setFilename(name || 'untitled.json')
    setFileHandle(handle)
    setScreen('editor')
  }

  const handleNew = () => {
    setJsonData(null)
    setFilename('untitled.json')
    setFileHandle(null)
    setScreen('landing')
  }

  return (
    <div className="app">
      {screen === 'landing' ? (
        <Landing onLoad={handleLoad} />
      ) : (
        <Editor
          data={jsonData}
          onChange={setJsonData}
          filename={filename}
          fileHandle={fileHandle}
          onNew={handleNew}
        />
      )}
    </div>
  )
}
