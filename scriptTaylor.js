
// Funcion para agregar texto a los botones
function agregarTexto(id, texto) {
    const input = document.getElementById(id);
    input.value += texto;
    input.focus();
}


// Metodo de Taylor
function calcularTaylor() {

    const funcionTexto = document.getElementById("funcion").value.trim();

    let a = parseFloat(document.getElementById("a").value);
    let x = parseFloat(document.getElementById("x").value);
    let grado = parseInt(document.getElementById("grado").value);


    // Limpiamos los resultados anteriores
    document.getElementById("mensaje").innerHTML = "";
    document.getElementById("resultado").style.display = "none";
    document.getElementById("tablaResultados").innerHTML = "";


    // Revisamos que se haya escrito una funcion
    if (funcionTexto === "") {
        document.getElementById("mensaje").innerHTML =
            "<p class='text-danger'>Ingresa una función f(x).</p>";
        return;
    }


    // Revisamos que se hayan ingresado los valores
    if (isNaN(a) || isNaN(x)) {
        document.getElementById("mensaje").innerHTML =
            "<p class='text-danger'>Ingresa el punto de expansión y el valor a aproximar.</p>";
        return;
    }


    // Revisamos el grado del polinomio
    if (isNaN(grado) || grado < 0 || grado > 10) {
        document.getElementById("mensaje").innerHTML =
            "<p class='text-danger'>El grado debe estar entre 0 y 10.</p>";
        return;
    }


    let funcion;
    let derivada;

    try {
        // Convertimos el texto en una funcion
        funcion = math.parse(funcionTexto);

        // Comenzamos con la funcion original
        derivada = funcion;

    } catch (error) {
        document.getElementById("mensaje").innerHTML =
            "<p class='text-danger'>La función no es válida. Revisa la expresión.</p>";
        return;
    }


    const tabla = document.getElementById("tablaResultados");

    let resultadoTaylor = 0;
    let polinomioTexto = "P" + grado + "(x) = ";


    // Comenzamos a calcular los terminos del polinomio
    for (let n = 0; n <= grado; n++) {

        try {
            // Evaluamos la derivada en el punto a
            const valorDerivada = derivada.evaluate({ x: a });

            // Calculamos el factorial
            const factorial = math.factorial(n);

            // Calculamos el termino de Taylor
            const termino =
                (valorDerivada / factorial) * Math.pow(x - a, n);

            // Sumamos el termino al resultado
            resultadoTaylor += termino;


            // Creamos una fila para la tabla
            const fila = document.createElement("tr");

            fila.innerHTML = `
                <td>${n}</td>
                <td>${formatearNumero(valorDerivada)}</td>
                <td>${factorial}</td>
                <td>${formatearNumero(termino)}</td>
                <td>${formatearNumero(resultadoTaylor)}</td>
            `;

            tabla.appendChild(fila);


            // Agregamos el termino al polinomio
            if (n === 0) {
                polinomioTexto += formatearNumero(valorDerivada);
            } else {
                polinomioTexto += " + (" +
                    formatearNumero(valorDerivada / factorial) +
                    ")(x - " + a + ")^" + n;
            }


            // Calculamos la siguiente derivada
            if (n < grado) {
                derivada = math.derivative(derivada, "x");
            }

        } catch (error) {
            document.getElementById("mensaje").innerHTML =
                "<p class='text-danger'>Ocurrió un error al calcular las derivadas.</p>";

            document.getElementById("tablaResultados").innerHTML = "";
            return;
        }
    }


    // Calculamos el valor real de la funcion
    let valorReal;

    try {
        valorReal = funcion.evaluate({ x: x });
    } catch (error) {
        document.getElementById("mensaje").innerHTML =
            "<p class='text-danger'>No se pudo evaluar la función.</p>";
        return;
    }


    // Calculamos el error absoluto
    const errorAbsoluto = Math.abs(valorReal - resultadoTaylor);


    // Calculamos el error porcentual
    let errorPorcentual;

    if (valorReal !== 0) {
        errorPorcentual =
            (errorAbsoluto / Math.abs(valorReal)) * 100;
    } else {
        errorPorcentual = null;
    }


    // Mostramos el resultado
    document.getElementById("resultado").style.display = "block";

    document.getElementById("polinomio").textContent =
        polinomioTexto;

    document.getElementById("aproximacion").textContent =
        formatearNumero(resultadoTaylor);

    document.getElementById("valorReal").textContent =
        formatearNumero(valorReal);

    document.getElementById("errorAbsoluto").textContent =
        formatearNumero(errorAbsoluto);

    document.getElementById("errorPorcentual").textContent =
        errorPorcentual !== null
            ? formatearNumero(errorPorcentual) + " %"
            : "No definido";


    // Generamos la grafica de la funcion y del polinomio de Taylor
    try {

        const funcionNumerica = (valorX) =>
            funcion.evaluate({ x: valorX });

        // Construimos el polinomio de Taylor numericamente
        const coeficientes = [];
        let derivadaGrafica = funcion;

        for (let n = 0; n <= grado; n++) {
            const valorDerivada = derivadaGrafica.evaluate({ x: a });
            coeficientes.push(valorDerivada / math.factorial(n));

            if (n < grado) {
                derivadaGrafica = math.derivative(derivadaGrafica, "x");
            }
        }

        const polinomioNumerico = (valorX) => {
            let suma = 0;

            for (let n = 0; n < coeficientes.length; n++) {
                suma += coeficientes[n] * Math.pow(valorX - a, n);
            }

            return suma;
        };

        // Definimos el rango de la grafica
        const minimo = Math.min(a, x) - Math.abs(x - a) * 0.5 - 1;
        const maximo = Math.max(a, x) + Math.abs(x - a) * 0.5 + 1;

        const datosFuncion = generarMuestrasFuncion(
            funcionNumerica,
            minimo,
            maximo,
            200
        );

        const datosTaylor = generarMuestrasFuncion(
            polinomioNumerico,
            minimo,
            maximo,
            200
        );

        dibujarGraficaNumerica("Aproximación mediante Taylor", [
            {
                label: "Función original",
                data: datosFuncion,
                showLine: true,
                pointRadius: 0,
                borderColor: "#2563eb",
                backgroundColor: "transparent"
            },
            {
                label: "Polinomio de Taylor",
                data: datosTaylor,
                showLine: true,
                pointRadius: 0,
                borderColor: "#dc2626",
                backgroundColor: "transparent"
            },
            {
                label: "Punto de expansión",
                data: [
                    {
                        x: a,
                        y: funcionNumerica(a)
                    }
                ],
                showLine: false,
                pointRadius: 6,
                backgroundColor: "#16a34a"
            },
            {
                label: "Valor aproximado",
                data: [
                    {
                        x: x,
                        y: resultadoTaylor
                    }
                ],
                showLine: false,
                pointRadius: 6,
                backgroundColor: "#f59e0b"
            }
        ]);

    } catch (error) {
        console.error("No se pudo generar la gráfica:", error);
    }
}


// Formato de los numeros
function formatearNumero(numero) {

    if (!isFinite(numero)) {
        return "No definido";
    }

    return Number(numero).toFixed(8);
}
