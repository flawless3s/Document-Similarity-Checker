import React, { useState, useRef, useEffect } from "react";
import "./App.css";

function App() {
  const [file1, setFile1] = useState(null);
  const [file2, setFile2] = useState(null);
  const [text1, setText1] = useState("");
  const [text2, setText2] = useState("");
  const [method, setMethod] = useState("cosine");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const drop1Ref = useRef(null);
  const drop2Ref = useRef(null);

  const handleFileChange = (e, setFile, setText, fileNum) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setText("");
      updateFileInfo(selectedFile, fileNum);
    }
  };

  const updateFileInfo = (file, fileNum) => {
    const infoEl = document.getElementById(`file${fileNum}info`);
    if (infoEl && file) {
      infoEl.innerHTML = `
        <div style="font-weight: 500; color: #1e293b;">${file.name}</div>
        <div class="muted-small">${(file.size / 1024).toFixed(2)} KB</div>
      `;
    }
  };

   useEffect(() => {
    const setupDragDrop = (dropRef, setFile, setText, fileNum) => {
      const dropZone = dropRef.current;
      if (!dropZone) return;

      const handleDragOver = (e) => {
        e.preventDefault();
        e.stopPropagation();
        dropZone.style.borderColor = "#0ea5a4";
        dropZone.style.backgroundColor = "#f0fdfa";
      };

      const handleDragLeave = (e) => {
        e.preventDefault();
        e.stopPropagation();
        dropZone.style.borderColor = "#e2e8f0";
        dropZone.style.backgroundColor = "white";
      };

      const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        dropZone.style.borderColor = "#e2e8f0";
        dropZone.style.backgroundColor = "white";

        const files = e.dataTransfer.files;
        if (files.length > 0) {
          setFile(files[0]);
          setText("");
          updateFileInfo(files[0], fileNum);
        }
      };

      dropZone.addEventListener("dragover", handleDragOver);
      dropZone.addEventListener("dragleave", handleDragLeave);
      dropZone.addEventListener("drop", handleDrop);

      return () => {
        dropZone.removeEventListener("dragover", handleDragOver);
        dropZone.removeEventListener("dragleave", handleDragLeave);
        dropZone.removeEventListener("drop", handleDrop);
      };
    };

    const cleanup1 = setupDragDrop(drop1Ref, setFile1, setText1, 1);
    const cleanup2 = setupDragDrop(drop2Ref, setFile2, setText2, 2);

    return () => {
      cleanup1?.();
      cleanup2?.();
    };
  }, []);

  const handlePaste = async (fileNum) => {
    try {
      const text = await navigator.clipboard.readText();
      if (text.trim()) {
        if (fileNum === 1) {
          setText1(text);
          setFile1(null);
          const infoEl = document.getElementById("file1info");
          infoEl.innerHTML = `
            <div style="font-weight: 500; color: #1e293b;">Pasted Text</div>
            <div class="muted-small">${text.length} characters</div>
          `;
        } else {
          setText2(text);
          setFile2(null);
          const infoEl = document.getElementById("file2info");
          infoEl.innerHTML = `
            <div style="font-weight: 500; color: #1e293b;">Pasted Text</div>
            <div class="muted-small">${text.length} characters</div>
          `;
        }
      }
    } catch (err) {
      alert("Failed to read clipboard. Please grant clipboard permission.");
    }
  };

  const handleClear = (fileNum) => {
    if (fileNum === 1) {
      setFile1(null);
      setText1("");
      document.getElementById("file1").value = "";
      document.getElementById("file1info").innerHTML = `
        <div class="muted-small">No file or text yet</div>
      `;
    } else {
      setFile2(null);
      setText2("");
      document.getElementById("file2").value = "";
      document.getElementById("file2info").innerHTML = `
        <div class="muted-small">No file or text yet</div>
      `;
    }
  };

  const handleCheckSimilarity = async () => {
    setError("");
    setResult(null);

    // Check if both inputs are provided
    const hasInput1 = file1 || text1.trim();
    const hasInput2 = file2 || text2.trim();

    if (!hasInput1 || !hasInput2) {
      setError("Please provide both documents (either as files or text).");
      return;
    }

    setLoading(true);

    try {
      let response;

      // If both are text inputs
      if (text1.trim() && text2.trim()) {
        response = await fetch("http://localhost:8000/compare_texts", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            text1: text1,
            text2: text2,
            method: method,
          }),
        });
      } else {
        // If files are involved
        const formData = new FormData();
        
        if (file1) {
          formData.append("file1", file1);
        } else {
          // Create a text file from pasted text
          const blob1 = new Blob([text1], { type: "text/plain" });
          formData.append("file1", blob1, "pasted_text_1.txt");
        }

        if (file2) {
          formData.append("file2", file2);
        } else {
          const blob2 = new Blob([text2], { type: "text/plain" });
          formData.append("file2", blob2, "pasted_text_2.txt");
        }

        formData.append("method", method);

        response = await fetch("http://localhost:8000/compare_files", {
          method: "POST",
          body: formData,
        });
      }

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const data = await response.json();
      
      if (data.error) {
        setError(data.error);
      } else {
        setResult(data.similarity_score);
      }
    } catch (err) {
      console.error(err);
      setError("Failed to check similarity. Make sure the backend server is running on port 8000.");
    } finally {
      setLoading(false);
    }
  };

  // Reset all
  const handleReset = () => {
    handleClear(1);
    handleClear(2);
    setMethod("cosine");
    setResult(null);
    setError("");
  };


  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      padding: "40px 20px",
      fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif"
    }}>
      <div style={{
        maxWidth: "1200px",
        margin: "0 auto",
        background: "white",
        borderRadius: "16px",
        boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
        padding: "40px"
      }}>
        <header style={{textAlign: "center", marginBottom: "40px"}}>
          <h1 style={{
            fontSize: "2.5rem",
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            marginBottom: "8px"
          }}>
            Document Similarity Checker
          </h1>
          <p style={{color: "#64748b", fontSize: "1rem"}}>
            Compare documents using various similarity metrics
          </p>
        </header>

        <div style={{display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px", marginBottom: "24px"}}>
          {/* Document 1 */}
          <section>
            <label style={{fontWeight: "600", display: "block", marginBottom: "8px", color: "#667eea"}}>
              Document 1
            </label>
            <div
              ref={drop1Ref}
              id="drop1"
              style={{
                border: "2px dashed #e2e8f0",
                borderRadius: "12px",
                padding: "24px",
                backgroundColor: "white",
                transition: "all 0.3s"
              }}
            >
              <div style={{marginBottom: "16px"}}>
                <div style={{display: "flex", gap: "12px", marginBottom: "16px", flexWrap: "wrap"}}>
                  <label
                    htmlFor="file1"
                    style={{
                      padding: "10px 20px",
                      background: "#667eea",
                      color: "white",
                      borderRadius: "8px",
                      cursor: "pointer",
                      fontWeight: "500",
                      border: "none"
                    }}
                  >
                    Upload File
                  </label>
                  <input
                    id="file1"
                    type="file"
                    accept=".txt,.docx,.pdf"
                    style={{display: "none"}}
                    onChange={(e) => handleFileChange(e, setFile1, setText1, 1)}
                  />

                  <button
                    onClick={() => handlePaste(1)}
                    style={{
                      padding: "10px 20px",
                      background: "white",
                      color: "#667eea",
                      border: "2px solid #667eea",
                      borderRadius: "8px",
                      cursor: "pointer",
                      fontWeight: "500"
                    }}
                  >
                    Paste Text
                  </button>
                  <span style={{color: "#94a3b8", fontSize: "0.875rem", alignSelf: "center"}}>
                    or drag file here
                  </span>
                </div>

                <div id="file1info" style={{padding: "12px", background: "#f8fafc", borderRadius: "8px"}}>
                  <div style={{color: "#94a3b8", fontSize: "0.875rem"}}>No file or text yet</div>
                </div>
              </div>

              <div style={{display: "flex", justifyContent: "space-between", alignItems: "center"}}>
                <div style={{fontSize: "0.75rem", color: "#94a3b8"}}>
                  Supported: txt, docx, pdf
                </div>
                <button
                  onClick={() => handleClear(1)}
                  style={{
                    background: "none",
                    border: "none",
                    color: "#ef4444",
                    cursor: "pointer",
                    fontSize: "0.875rem",
                    fontWeight: "500"
                  }}
                >
                  Clear
                </button>
              </div>
            </div>
          </section>

          {/* Document 2 */}
          <section>
            <label style={{fontWeight: "600", display: "block", marginBottom: "8px", color: "#764ba2"}}>
              Document 2
            </label>
            <div
              ref={drop2Ref}
              id="drop2"
              style={{
                border: "2px dashed #e2e8f0",
                borderRadius: "12px",
                padding: "24px",
                backgroundColor: "white",
                transition: "all 0.3s"
              }}
            >
              <div style={{marginBottom: "16px"}}>
                <div style={{display: "flex", gap: "12px", marginBottom: "16px", flexWrap: "wrap"}}>
                  <label
                    htmlFor="file2"
                    style={{
                      padding: "10px 20px",
                      background: "#764ba2",
                      color: "white",
                      borderRadius: "8px",
                      cursor: "pointer",
                      fontWeight: "500",
                      border: "none"
                    }}
                  >
                    Upload File
                  </label>
                  <input
                    id="file2"
                    type="file"
                    accept=".txt,.docx,.pdf"
                    style={{display: "none"}}
                    onChange={(e) => handleFileChange(e, setFile2, setText2, 2)}
                  />

                  <button
                    onClick={() => handlePaste(2)}
                    style={{
                      padding: "10px 20px",
                      background: "white",
                      color: "#764ba2",
                      border: "2px solid #764ba2",
                      borderRadius: "8px",
                      cursor: "pointer",
                      fontWeight: "500"
                    }}
                  >
                    Paste Text
                  </button>
                  <span style={{color: "#94a3b8", fontSize: "0.875rem", alignSelf: "center"}}>
                    or drag file here
                  </span>
                </div>

                <div id="file2info" style={{padding: "12px", background: "#f8fafc", borderRadius: "8px"}}>
                  <div style={{color: "#94a3b8", fontSize: "0.875rem"}}>No file or text yet</div>
                </div>
              </div>

              <div style={{display: "flex", justifyContent: "space-between", alignItems: "center"}}>
                <div style={{fontSize: "0.75rem", color: "#94a3b8"}}>
                  Supported: txt, docx, pdf
                </div>
                <button
                  onClick={() => handleClear(2)}
                  style={{
                    background: "none",
                    border: "none",
                    color: "#ef4444",
                    cursor: "pointer",
                    fontSize: "0.875rem",
                    fontWeight: "500"
                  }}
                >
                  Clear
                </button>
              </div>
            </div>
          </section>
        </div>

        {/* Method Selection */}
        <div style={{marginBottom: "24px", padding: "20px", background: "#f8fafc", borderRadius: "12px"}}>
          <label style={{fontWeight: "600", display: "block", marginBottom: "12px", color: "#1e293b"}}>
            Similarity Method
          </label>
          <div style={{display: "flex", gap: "12px", flexWrap: "wrap"}}>
            {["cosine", "jaccard", "dice", "overlap", "ngram"].map((m) => (
              <label key={m} style={{display: "flex", alignItems: "center", cursor: "pointer"}}>
                <input
                  type="radio"
                  name="method"
                  value={m}
                  checked={method === m}
                  onChange={(e) => setMethod(e.target.value)}
                  style={{marginRight: "6px"}}
                />
                <span style={{textTransform: "capitalize", fontSize: "0.95rem"}}>{m}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Controls */}
        <div style={{display: "flex", gap: "12px", marginBottom: "24px"}}>
          <button
            onClick={handleCheckSimilarity}
            disabled={loading}
            style={{
              flex: 1,
              padding: "14px 24px",
              background: loading ? "#94a3b8" : "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              color: "white",
              border: "none",
              borderRadius: "8px",
              cursor: loading ? "not-allowed" : "pointer",
              fontWeight: "600",
              fontSize: "1rem"
            }}
          >
            {loading ? "Checking..." : "Check Similarity"}
          </button>
          <button
            onClick={handleReset}
            style={{
              padding: "14px 24px",
              background: "white",
              color: "#64748b",
              border: "2px solid #e2e8f0",
              borderRadius: "8px",
              cursor: "pointer",
              fontWeight: "600",
              fontSize: "1rem"
            }}
          >
            Reset
          </button>
        </div>

        {/* Result */}
        <div
          style={{
            padding: "24px",
            background: result !== null ? "#f0fdf4" : error ? "#fef2f2" : "#f8fafc",
            borderRadius: "12px",
            border: result !== null ? "2px solid #86efac" : error ? "2px solid #fca5a5" : "2px solid #e2e8f0"
          }}
        >
          {loading && (
            <div style={{textAlign: "center", color: "#64748b"}}>
              Analyzing documents...
            </div>
          )}
          {error && (
            <div style={{color: "#dc2626", fontWeight: "500"}}>
              ❌ {error}
            </div>
          )}
          {result !== null && !loading && (
            <div style={{textAlign: "center"}}>
              <div style={{fontSize: "1rem", color: "#16a34a", marginBottom: "8px", fontWeight: "500"}}>
                ✅ Similarity Score
              </div>
              <div style={{fontSize: "3rem", fontWeight: "700", color: "#15803d"}}>
                {(result * 100).toFixed(2)}%
              </div>
              <div style={{fontSize: "0.875rem", color: "#64748b", marginTop: "8px"}}>
                Method: {method.toUpperCase()}
              </div>
            </div>
          )}
          {!loading && !error && result === null && (
            <div style={{color: "#94a3b8", textAlign: "center"}}>
              Results will appear here after checking similarity.
            </div>
          )}
        </div>

        <div style={{textAlign: "center", marginTop: "32px", color: "#94a3b8", fontSize: "0.875rem"}}>
          NLP Project (A038 | A067 | A070)
        </div>
      </div>
    </div>
  );
}

export default App;
