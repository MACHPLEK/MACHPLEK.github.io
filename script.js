
// AGREGAR FUNCIONES CON LOS BOTONES

function agregarFuncion(texto) {
    const campo = document.getElementById("funcion");
    campo.value += texto;
    campo.focus();
}

// CONVERTIR LA FUNCIÓN

function convertirFuncion(funcionTexto) {
    try {
        const expresion = math.parse(funcionTexto);
        const compilada = expresion.compile();

        return function (x) {
            return compilada.evaluate({ x: x });
        };
    } catch (error) {
        throw new Error("La función no es válida.");
    }
}

// BUSCAR INTERVALO AUTOMÁTICAMENTE

function buscarIntervalo(f) {
    const inicio = -100;
    const fin = 100;
    const paso = 0.5;

    let x1 = inicio;

    while (x1 < fin) {
        const x2 = x1 + paso;

        try {
            const f1 = f(x1);
            const f2 = f(x2);

            if (!Number.isFinite(f1) || !Number.isFinite(f2)) {
                x1 = x2;
                continue;
            }

            if (f1 === 0) {
                return { a: x1, b: x1 };
            }

            if (f1 * f2 < 0) {
                return { a: x1, b: x2 };
            }

        } catch (error) {
            // Continuamos buscando
        }

        x1 = x2;
    }

    return null;
}

// MÉTODO DE BISECCIÓN

function calcularBiseccion() {
    const mensaje = document.getElementById("mensaje");
    const resultado = document.getElementById("resultado");
    const tabla = document.getElementById("tablaResultados");

    // Limpiar resultados anteriores
    mensaje.innerHTML = "";
    resultado.style.display = "none";
    tabla.innerHTML = "";

    const funcionTexto =
        document.getElementById("funcion").value.trim();

    let aTexto = document.getElementById("a").value;
    let bTexto = document.getElementById("b").value;
    let toleranciaTexto = document.getElementById("tolerancia").value;
    let maxIteracionesTexto = document.getElementById("maxIteraciones").value;

    // VALIDAR FUNCIÓN

    if (funcionTexto === "") {
        mensaje.innerHTML = "Introduce una función.";
        return;
    }

    let f;

    try {
        f = convertirFuncion(funcionTexto);
    } catch (error) {
        mensaje.innerHTML = "La función introducida no es válida.";
        return;
    }

    // TOLERANCIA

    let tolerancia;

    if (toleranciaTexto === "") {
        tolerancia = 0.01;
    } else {
        tolerancia = Number(toleranciaTexto);
    }

    if (!Number.isFinite(tolerancia) || tolerancia <= 0) {
        mensaje.innerHTML = "La tolerancia debe ser mayor que 0.";
        return;
    }

    // MÁXIMO DE ITERACIONES

    let maxIteraciones;

    if (maxIteracionesTexto === "") {
        maxIteraciones = 100;
    } else {
        maxIteraciones = Number(maxIteracionesTexto);
    }

    if (!Number.isFinite(maxIteraciones) || maxIteraciones <= 0) {
        mensaje.innerHTML = "El máximo de iteraciones no es válido.";
        return;
    }

    maxIteraciones = Math.floor(maxIteraciones);

    // INTERVALO

    let a;
    let b;

    const tieneA = aTexto !== "";
    const tieneB = bTexto !== "";

    if (!tieneA && !tieneB) {
        const intervalo = buscarIntervalo(f);

        if (!intervalo) {
            mensaje.innerHTML =
                "No se encontró automáticamente un intervalo donde exista cambio de signo.";
            return;
        }

        a = intervalo.a;
        b = intervalo.b;

    } else if (tieneA && tieneB) {
        a = Number(aTexto);
        b = Number(bTexto);

    } else if (tieneA && !tieneB) {
        a = Number(aTexto);

        const intervalo = buscarIntervaloDesde(f, a, true);

        if (!intervalo) {
            mensaje.innerHTML =
                "No se pudo encontrar automáticamente el valor de b.";
            return;
        }

        b = intervalo.b;

    } else {
        b = Number(bTexto);

        const intervalo = buscarIntervaloDesde(f, b, false);

        if (!intervalo) {
            mensaje.innerHTML =
                "No se pudo encontrar automáticamente el valor de a.";
            return;
        }

        a = intervalo.a;
    }

    // VALIDAR A Y B

    if (!Number.isFinite(a) || !Number.isFinite(b)) {
        mensaje.innerHTML = "Los valores del intervalo no son válidos.";
        return;
    }

    if (a === b) {
        mensaje.innerHTML = "Los valores a y b no pueden ser iguales.";
        return;
    }

    if (a > b) {
        const temporal = a;
        a = b;
        b = temporal;
    }

    // Guardamos el intervalo original para la gráfica
    const intervaloInicialA = a;
    const intervaloInicialB = b;

    // EVALUAR EXTREMOS

    let fa;
    let fb;

    try {
        fa = f(a);
        fb = f(b);
    } catch (error) {
        mensaje.innerHTML =
            "No se pudo evaluar la función en el intervalo.";
        return;
    }

    if (!Number.isFinite(fa) || !Number.isFinite(fb)) {
        mensaje.innerHTML =
            "La función no está definida en alguno de los extremos.";
        return;
    }

    // RAÍZ EXACTA EN A

    if (fa === 0) {
        mostrarResultado(a, 0, a, b, tolerancia);
        dibujarGraficaBiseccion(
            f, intervaloInicialA, intervaloInicialB, a
        );
        return;
    }

    // RAÍZ EXACTA EN B

    if (fb === 0) {
        mostrarResultado(b, 0, a, b, tolerancia);
        dibujarGraficaBiseccion(
            f, intervaloInicialA, intervaloInicialB, b
        );
        return;
    }

    // VALIDAR CAMBIO DE SIGNO

    if (fa * fb > 0) {
        mensaje.innerHTML =
            "No existe cambio de signo en el intervalo. Para aplicar bisección debe cumplirse f(a) · f(b) < 0.";
        return;
    }

    // BISECCIÓN

    let xm;
    let fxm;
    let error = Infinity;
    let iteracion = 0;
    let raiz = null;

    while (
        error > tolerancia &&
        iteracion < maxIteraciones
    ) {
        iteracion++;

        xm = (a + b) / 2;

        try {
            fxm = f(xm);
        } catch (errorFuncion) {
            mensaje.innerHTML = "No se pudo evaluar la función.";
            return;
        }

        if (!Number.isFinite(fxm)) {
            mensaje.innerHTML =
                "La función no está definida en uno de los puntos evaluados.";
            return;
        }

        error = Math.abs(b - a) / 2;

        // AGREGAR FILA A LA TABLA

        const fila = document.createElement("tr");

        fila.innerHTML = `
            <td>${iteracion}</td>
            <td>${formatearNumero(a)}</td>
            <td>${formatearNumero(b)}</td>
            <td>${formatearNumero(xm)}</td>
            <td>${formatearNumero(fxm)}</td>
            <td>${formatearNumero(error)}</td>
        `;

        tabla.appendChild(fila);

        // ENCONTRAMOS LA RAÍZ

        if (fxm === 0) {
            raiz = xm;
            error = 0;
            break;
        }

        // CAMBIAR INTERVALO

        if (fa * fxm < 0) {
            b = xm;
            fb = fxm;
        } else {
            a = xm;
            fa = fxm;
        }

        raiz = xm;
    }

    // MOSTRAR RESULTADO

    mostrarResultado(raiz, iteracion, a, b, tolerancia);

    // GENERAR GRÁFICA

    dibujarGraficaBiseccion(
        f,
        intervaloInicialA,
        intervaloInicialB,
        raiz
    );

    // MENSAJE

    if (iteracion >= maxIteraciones && error > tolerancia) {
        mensaje.innerHTML =
            "Se alcanzó el máximo de iteraciones antes de llegar a la tolerancia.";
    } else {
        mensaje.innerHTML = "Cálculo realizado correctamente.";
    }
}

// BUSCAR INTERVALO DESDE UN EXTREMO

function buscarIntervaloDesde(f, punto, buscarDerecha) {
    const paso = 0.5;
    let xAnterior = punto;
    let fAnterior;

    try {
        fAnterior = f(xAnterior);
    } catch (error) {
        return null;
    }

    for (let i = 1; i <= 400; i++) {
        let xActual;

        if (buscarDerecha) {
            xActual = punto + i * paso;
        } else {
            xActual = punto - i * paso;
        }

        try {
            const fActual = f(xActual);

            if (
                Number.isFinite(fAnterior) &&
                Number.isFinite(fActual)
            ) {
                if (fAnterior * fActual < 0) {
                    if (buscarDerecha) {
                        return {
                            a: xAnterior,
                            b: xActual
                        };
                    } else {
                        return {
                            a: xActual,
                            b: xAnterior
                        };
                    }
                }
            }

            xAnterior = xActual;
            fAnterior = fActual;

        } catch (error) {
            xAnterior = xActual;
        }
    }

    return null;
}

// MOSTRAR RESULTADO

function mostrarResultado(raiz, iteraciones, a, b, tolerancia) {
    document.getElementById("raiz").textContent =
        formatearNumero(raiz);

    document.getElementById("numeroIteraciones").textContent =
        iteraciones;

    document.getElementById("intervaloUtilizado").textContent =
        `[ ${formatearNumero(a)}, ${formatearNumero(b)} ]`;

    document.getElementById("toleranciaUtilizada").textContent =
        formatearNumero(tolerancia);

    document.getElementById("resultado").style.display = "block";
}

// GENERAR GRÁFICA DE BISECCIÓN

function dibujarGraficaBiseccion(f, a, b, raiz) {
    const minimo = a - (b - a) * 0.15;
    const maximo = b + (b - a) * 0.15;

    const datosFuncion = generarMuestrasFuncion(
        f,
        minimo,
        maximo,
        200
    );

    let valorRaiz = null;

    try {
        valorRaiz = f(raiz);
    } catch (error) {
        valorRaiz = null;
    }

    const conjuntos = [
        {
            label: "Función f(x)",
            data: datosFuncion,
            showLine: true,
            pointRadius: 0,
            borderColor: "#2563eb",
            borderWidth: 2
        },
        {
            label: "Raíz aproximada",
            data: [
                {
                    x: raiz,
                    y: Number.isFinite(valorRaiz) ? valorRaiz : 0
                }
            ],
            showLine: false,
            pointRadius: 7,
            backgroundColor: "#e67e22",
            borderColor: "#e67e22"
        },
        {
            label: "Eje x",
            data: [
                { x: minimo, y: 0 },
                { x: maximo, y: 0 }
            ],
            showLine: true,
            pointRadius: 0,
            borderColor: "#777777",
            borderDash: [5, 5]
        }
    ];

    dibujarGraficaNumerica(
        "Gráfica del método de Bisección",
        conjuntos
    );
}

// FORMATEAR NÚMEROS

function formatearNumero(numero) {
    if (!Number.isFinite(numero)) {
        return "No definido";
    }

    return Number(numero)
        .toFixed(10)
        .replace(/\.?0+$/, "");
}
