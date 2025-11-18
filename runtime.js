let pyodideReady = false;

async function loadPyodideOnce() {
    if (!pyodideReady) {
        window.pyodide = await loadPyodide();
        pyodideReady = true;
    }
}

async function runPython() {
    await loadPyodideOnce();
    const code = document.getElementById("python").textContent;

    try {
        const result = pyodide.runPython(code);
        alert("Salida:\n" + result);
    } catch (err) {
        alert("Error en Python:\n" + err);
    }
}
