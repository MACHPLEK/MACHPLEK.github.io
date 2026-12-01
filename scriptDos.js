
// 1. FUNCION PARA LOS BOTONES

function agregarTexto(idCampo, texto) {
    const campo = document.getElementById(idCampo);

    if (campo) {
        campo.value += texto;
        campo.focus();
    }
}

// ALIAS EN CASO DE LLAMAR CON UN SOLO PARAMETRO

function agregarFuncion(texto) {
    agregarTexto("funcion", texto);
}

// 2. PARSER Y EVALUADOR CON MATH.JS

function convertirFuncion(funcionTexto) {
    try {
        const expresion = math.parse(funcionTexto);
        const compilada = expresion.compile();

        return function (x) {
            return compilada.evaluate({ x: x });
        };

    } catch (error) {
        throw new Error("La función introducida no es válida.");
    }
}

// 3. CÁLCULO DE BISECCIÓN ABIERTA / PUNTO FIJO

function calcularBiseccionAbierta() {
    const mensaje = document.getElementById("mensaje");
    const resultado = document.getElementById("resultado");
    const tabla = document.getElementById("tablaResultados");

    mensaje.innerHTML = "";
    resultado.style.display = "none";
    tabla.innerHTML = "";

    const campoG = document.getElementById("funcion");
    const campoX0 = document.getElementById("x0");
    const campoTol = document.getElementById("tolerancia");
    const campoMaxIter = document.getElementById("maxIteraciones");

    if (!campoG || !campoX0) {
        mensaje.innerHTML = "Error interno: Faltan campos en el HTML.";
        return;
    }

    const gTexto = campoG.value.trim();
    const x0Texto = campoX0.value;
    const toleranciaTexto = campoTol ? campoTol.value : "";
    const maxIteracionesTexto = campoMaxIter ? campoMaxIter.value : "";

    if (gTexto === "") {
        mensaje.innerHTML = "Introduce la función despejada g(x).";
        return;
    }

    if (x0Texto === "") {
        mensaje.innerHTML = "Introduce el valor inicial x₀.";
        return;
    }

    let g;

    try {
        g = convertirFuncion(gTexto);
    } catch (error) {
        mensaje.innerHTML = "La función g(x) introducida no es válida.";
        return;
    }

    let x0 = Number(x0Texto);
    let tolerancia = toleranciaTexto === "" ? 0.01 : Number(toleranciaTexto);
    let maxIteraciones = maxIteracionesTexto === "" ? 100 : Math.floor(Number(maxIteracionesTexto));

    // Validar datos
    if (!Number.isFinite(x0)) {
        mensaje.innerHTML = "El valor inicial no es válido.";
        return;
    }

    if (!Number.isFinite(tolerancia) || tolerancia <= 0) {
        mensaje.innerHTML = "La tolerancia debe ser mayor que 0.";
        return;
    }

    if (!Number.isFinite(maxIteraciones) || maxIteraciones <= 0) {
        mensaje.innerHTML = "El máximo de iteraciones debe ser mayor que 0.";
        return;
    }

    let xActual = x0;
    let xSiguiente;
    let error = Infinity;
    let iteracion = 0;

    while (error > tolerancia && iteracion < maxIteraciones) {
        iteracion++;

        try {
            xSiguiente = g(xActual);
        } catch (e) {
            mensaje.innerHTML = "Error al evaluar la función en x = " + xActual;
            return;
        }

        if (!Number.isFinite(xSiguiente)) {
            mensaje.innerHTML = "La función diverge o produce un valor indeterminado.";
            return;
        }

        error = Math.abs(xSiguiente - xActual);

        // Fila de la tabla
        const fila = document.createElement("tr");

        fila.innerHTML = `
            <td>${iteracion}</td>
            <td>${formatearNumero(xActual)}</td>
            <td>${formatearNumero(xSiguiente)}</td>
            <td>${formatearNumero(error)}</td>
        `;

        tabla.appendChild(fila);

        xActual = xSiguiente;
    }

    // MOSTRAR RESULTADOS

    const elemRaiz = document.getElementById("raiz");
    const elemIter = document.getElementById("numeroIteraciones");
    const elemError = document.getElementById("errorFinal");
    const elemEstado = document.getElementById("estadoConvergencia");

    if (elemRaiz) elemRaiz.textContent = formatearNumero(xActual);
    if (elemIter) elemIter.textContent = iteracion;
    if (elemError) elemError.textContent = formatearNumero(error);

    if (iteracion >= maxIteraciones && error > tolerancia) {
        if (elemEstado) elemEstado.textContent = "Divergente o límite alcanzado";

        mensaje.innerHTML =
            "Se alcanzó el máximo de iteraciones antes de lograr la tolerancia.";
    } else {
        if (elemEstado) elemEstado.textContent = "Convergente";

        mensaje.innerHTML = "Cálculo realizado correctamente.";
    }

    resultado.style.display = "block";

    // GENERAR GRÁFICA
    dibujarGraficaPuntoFijo(g, x0, xActual);
}

// 4. GENERAR GRÁFICA DEL MÉTODO DE PUNTO FIJO

function dibujarGraficaPuntoFijo(g, x0, raiz) {

    // Definir el rango de la gráfica
    const distancia = Math.max(Math.abs(raiz - x0), 1);
    const minimo = Math.min(x0, raiz) - distancia;
    const maximo = Math.max(x0, raiz) + distancia;

    // Graficar la función g(x)
    const datosFuncion = generarMuestrasFuncion(
        g,
        minimo,
        maximo,
        200
    );

    // Graficar la recta y = x
    const datosRecta = [
        { x: minimo, y: minimo },
        { x: maximo, y: maximo }
    ];

    let valorRaiz;

    try {
        valorRaiz = g(raiz);
    } catch (error) {
        valorRaiz = null;
    }

    dibujarGraficaNumerica("Gráfica del método de Punto Fijo", [
        {
            label: "Función g(x)",
            data: datosFuncion,
            showLine: true,
            pointRadius: 0,
            borderColor: "#2563eb",
            borderWidth: 2
        },
        {
            label: "Recta y = x",
            data: datosRecta,
            showLine: true,
            pointRadius: 0,
            borderColor: "#16a34a",
            borderWidth: 2,
            borderDash: [6, 4]
        },
        {
            label: "Aproximación final",
            data: [
                {
                    x: raiz,
                    y: Number.isFinite(valorRaiz) ? valorRaiz : raiz
                }
            ],
            showLine: false,
            pointRadius: 7,
            backgroundColor: "#e67e22",
            borderColor: "#e67e22"
        },
        {
            label: "Valor inicial",
            data: [
                {
                    x: x0,
                    y: g(x0)
                }
            ],
            showLine: false,
            pointRadius: 5,
            backgroundColor: "#9333ea",
            borderColor: "#9333ea"
        }
    ]);
}

// 5. FORMATEAR NÚMEROS

function formatearNumero(numero) {
    if (!Number.isFinite(numero)) return "No definido";

    return Number(numero).toFixed(10).replace(/\.?0+$/, "");
}
