function tokenize(input) {
    const tokens = [];
    const regex = /\s+|let|print|[0-9]+|[A-Za-z_]\w*|=|;|\+|\-|\*|\/|\(|\)/g;

    let match;
    while ((match = regex.exec(input)) !== null) {
        const value = match[0].trim();
        if (value === "") continue;

        let type = "IDENT";

        if (!isNaN(value)) type = "NUMBER";
        else if (value === "let") type = "LET";
        else if (value === "print") type = "PRINT";
        else if (value === "=") type = "EQUAL";
        else if (value === ";") type = "SEMI";

        tokens.push({ type, value });
    }

    return tokens;
}
function parse(tokens) {
    let i = 0;

    function eat(type) {
        if (tokens[i]?.type === type) return tokens[i++];
        throw new Error("Se esperaba " + type);
    }

    function parseStatement() {
        if (tokens[i].type === "LET") {
            eat("LET");
            const id = eat("IDENT").value;
            eat("EQUAL");
            const value = eat("NUMBER").value;
            eat("SEMI");

            return { type: "VarDecl", id, value };
        }

        if (tokens[i].type === "PRINT") {
            eat("PRINT");
            const id = eat("IDENT").value;
            eat("SEMI");

            return { type: "Print", id };
        }

        throw new Error("Instrucción desconocida: " + tokens[i].value);
    }

    const body = [];
    while (i < tokens.length) body.push(parseStatement());

    return { type: "Program", body };
}
function semantic(ast) {
    const vars = new Set();
    const errors = [];

    for (const stmt of ast.body) {
        if (stmt.type === "VarDecl") {
            if (vars.has(stmt.id)) {
                errors.push("Variable ya declarada: " + stmt.id);
            }
            vars.add(stmt.id);
        }

        if (stmt.type === "Print") {
            if (!vars.has(stmt.id)) {
                errors.push("Variable no declarada: " + stmt.id);
            }
        }
    }

    return errors;
}
function toPython(ast) {
    let output = "";

    for (const stmt of ast.body) {
        if (stmt.type === "VarDecl") {
            output += `${stmt.id} = ${stmt.value}\n`;
        }

        if (stmt.type === "Print") {
            output += `print(${stmt.id})\n`;
        }
    }

    return output;
}
function compileCode() {
    const input = document.getElementById("code").value;

    try {
        const tokens = tokenize(input);
        document.getElementById("tokens").textContent = JSON.stringify(tokens, null, 2);

        const ast = parse(tokens);
        document.getElementById("ast").textContent = JSON.stringify(ast, null, 2);

        const errors = semantic(ast);
        document.getElementById("errors").textContent = JSON.stringify(errors, null, 2);

        if (errors.length === 0) {
            const py = toPython(ast);
            document.getElementById("python").textContent = py;
        }

    } catch (e) {
        document.getElementById("errors").textContent = e.toString();
    }
}
