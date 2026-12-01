
// Funcion para calcular automaticamente los valores de f(x)
function rellenarValoresFuncion() {

    const expresion = document.getElementById("funcionLagrange").value.trim();
    const mensaje = document.getElementById("mensaje");

    mensaje.innerHTML = "";

    if (expresion === "") {
        mensaje.innerHTML =
            "<p class='text-danger'>Escribe la funcion que deseas evaluar.</p>";
        return;
    }

    const entradasX = document.querySelectorAll(".dato-x");
    const entradasY = document.querySelectorAll(".dato-y");

    const valoresX = [];

    // Revisamos que todos los valores de x esten completos
    for (let i = 0; i < entradasX.length; i++) {

        if (entradasX[i].value.trim() === "") {
            mensaje.innerHTML =
                `<p class='text-danger'>Introduce el valor de x del punto ${i + 1}.</p>`;
            return;
        }

        const x = Number(entradasX[i].value);

        if (!Number.isFinite(x)) {
            mensaje.innerHTML =
                "<p class='text-danger'>Ingresa valores numericos validos.</p>";
            return;
        }

        if (valoresX.includes(x)) {
            mensaje.innerHTML =
                "<p class='text-danger'>No puede haber valores de x repetidos.</p>";
            return;
        }

        valoresX.push(x);
    }

    // Evaluamos la funcion
    try {

        const resultados = [];

        for (let i = 0; i < valoresX.length; i++) {

            const resultado = math.evaluate(expresion, {
                x: valoresX[i]
            });

            if (typeof resultado !== "number" || !Number.isFinite(resultado)) {
                throw new Error("Resultado no valido");
            }

            resultados.push(resultado);
        }

        // Colocamos los resultados en la tabla
        for (let i = 0; i < entradasY.length; i++) {
            entradasY[i].value = resultados[i];
        }

        mensaje.innerHTML =
            "<p style='color:#1677b8;'>Los valores de f(x) se calcularon correctamente.</p>";

    } catch (error) {

        mensaje.innerHTML =
            "<p class='text-danger'>La funcion no es valida o no se pudo evaluar.</p>";

    }
}


// Funcion para agregar un nuevo punto
function agregarPunto() {

    const cuerpo = document.getElementById("cuerpoPuntos");
    const numero = cuerpo.rows.length + 1;

    const fila = document.createElement("tr");

    fila.innerHTML = `
        <td>${numero}</td>

        <td>
            <input type="number" class="dato-x"
                step="any" placeholder="x${numero - 1}">
        </td>

        <td>
            <input type="number" class="dato-y"
                step="any" placeholder="f(x${numero - 1})">
        </td>

        <td>
            <button type="button" class="btn-eliminar"
                onclick="eliminarPunto(this)">
                Eliminar
            </button>
        </td>
    `;

    cuerpo.appendChild(fila);

    actualizarNumeracion();
}


// Funcion para eliminar un punto
function eliminarPunto(boton) {

    const cuerpo = document.getElementById("cuerpoPuntos");

    if (cuerpo.rows.length <= 2) {
        return;
    }

    boton.closest("tr").remove();

    actualizarNumeracion();
}


// Actualizamos la numeracion de los puntos
function actualizarNumeracion() {

    const filas = document.querySelectorAll("#cuerpoPuntos tr");

    filas.forEach((fila, indice) => {

        fila.cells[0].textContent = indice + 1;

        const boton = fila.querySelector(".btn-eliminar");

        if (boton) {
            boton.disabled = filas.length <= 2;
        }

        fila.querySelector(".dato-x").placeholder = `x${indice}`;
        fila.querySelector(".dato-y").placeholder = `f(x${indice})`;

    });
}


// Funcion para desarrollar el polinomio de Lagrange
function desarrollarPolinomio(puntos) {

    // Los coeficientes se guardan desde la potencia 0
    let coeficientesFinales = Array(puntos.length).fill(0);

    for (let i = 0; i < puntos.length; i++) {

        let coeficientesBase = [1];
        let denominador = 1;

        // Construimos el numerador de Li(x)
        for (let j = 0; j < puntos.length; j++) {

            if (i !== j) {

                const nuevo = Array(coeficientesBase.length + 1).fill(0);

                // Multiplicamos por (x - xj)
                for (let k = 0; k < coeficientesBase.length; k++) {

                    nuevo[k] += coeficientesBase[k] * (-puntos[j].x);
                    nuevo[k + 1] += coeficientesBase[k];

                }

                coeficientesBase = nuevo;

                denominador *= puntos[i].x - puntos[j].x;

            }
        }

        // Multiplicamos por f(xi) y dividimos entre el denominador
        for (let k = 0; k < coeficientesBase.length; k++) {

            coeficientesFinales[k] +=
                puntos[i].y * coeficientesBase[k] / denominador;

        }
    }

    // Eliminamos posibles errores numericos muy pequeños
    coeficientesFinales = coeficientesFinales.map(coeficiente =>
        Math.abs(coeficiente) < 1e-10 ? 0 : coeficiente
    );

    // Construimos el polinomio desarrollado
    const terminos = [];

    for (let i = coeficientesFinales.length - 1; i >= 0; i--) {

        const coeficiente = coeficientesFinales[i];

        if (coeficiente === 0) {
            continue;
        }

        const valor = formatearNumero(Math.abs(coeficiente));

        let termino = "";

        if (i === 0) {
            termino = valor;
        } else if (i === 1) {
            termino = `${valor}x`;
        } else {
            termino = `${valor}x^${i}`;
        }

        if (terminos.length === 0) {

            terminos.push(
                (coeficiente < 0 ? "-" : "") + termino
            );

        } else {

            terminos.push(
                (coeficiente < 0 ? " - " : " + ") + termino
            );

        }
    }

    return terminos.length > 0
        ? "P(x) = " + terminos.join("")
        : "P(x) = 0";
}


// Metodo de interpolacion de Lagrange
function calcularLagrange() {

    const mensaje = document.getElementById("mensaje");
    const resultado = document.getElementById("resultado");
    const tabla = document.getElementById("tablaResultados");

    mensaje.innerHTML = "";
    resultado.style.display = "none";
    tabla.innerHTML = "";

    const entradasX = document.querySelectorAll(".dato-x");
    const entradasY = document.querySelectorAll(".dato-y");

    const puntos = [];

    // Revisamos que los datos sean validos
    for (let i = 0; i < entradasX.length; i++) {

        const x = entradasX[i].value.trim();
        const y = entradasY[i].value.trim();

        if (x === "" || y === "") {
            mensaje.innerHTML =
                "<p class='text-danger'>Completa todos los valores de x y f(x).</p>";
            return;
        }

        const valorX = Number(x);
        const valorY = Number(y);

        if (!Number.isFinite(valorX) || !Number.isFinite(valorY)) {
            mensaje.innerHTML =
                "<p class='text-danger'>Ingresa valores numericos validos.</p>";
            return;
        }

        puntos.push({
            x: valorX,
            y: valorY
        });
    }

    // Revisamos que no existan valores de x repetidos
    for (let i = 0; i < puntos.length; i++) {

        for (let j = i + 1; j < puntos.length; j++) {

            if (puntos[i].x === puntos[j].x) {
                mensaje.innerHTML =
                    "<p class='text-danger'>No puede haber valores de x repetidos.</p>";
                return;
            }
        }
    }

    // Obtenemos el valor donde se desea interpolar
    const valorX = document.getElementById("valorX").value.trim();

    if (valorX === "") {
        mensaje.innerHTML =
            "<p class='text-danger'>Ingresa el valor de x que deseas interpolar.</p>";
        return;
    }

    const xInterpolar = Number(valorX);

    if (!Number.isFinite(xInterpolar)) {
        mensaje.innerHTML =
            "<p class='text-danger'>Ingresa un valor valido para x.</p>";
        return;
    }

    // Calculamos el polinomio de Lagrange
    let resultadoFinal = 0;
    const terminos = [];

    for (let i = 0; i < puntos.length; i++) {

        let numerador = 1;
        let denominador = 1;
        const factores = [];

        for (let j = 0; j < puntos.length; j++) {

            if (i !== j) {

                numerador *= xInterpolar - puntos[j].x;
                denominador *= puntos[i].x - puntos[j].x;

                factores.push(
                    `(x - ${formatearNumero(puntos[j].x)})`
                );
            }
        }

        const Li = numerador / denominador;
        const termino = puntos[i].y * Li;

        resultadoFinal += termino;

        let baseTexto;

        if (factores.length === 0) {
            baseTexto = "1";
        } else {
            baseTexto =
                "(" + factores.join(" * ") + ") / (" +
                formatearNumero(denominador) + ")";
        }

        terminos.push(
            `(${formatearNumero(puntos[i].y)}) * ${baseTexto}`
        );

        // Agregamos el procedimiento a la tabla
        const fila = document.createElement("tr");

        fila.innerHTML = `
            <td>${i + 1}</td>
            <td>${baseTexto}</td>
            <td>${formatearNumero(puntos[i].y)}</td>
            <td>${formatearNumero(termino)}</td>
        `;

        tabla.appendChild(fila);
    }

    // Construimos las dos formas del polinomio
    const polinomioTexto = "P(x) = " + terminos.join(" + ");
    const polinomioExpandido = desarrollarPolinomio(puntos);

    document.getElementById("polinomio").textContent =
        polinomioTexto;

    document.getElementById("polinomioExpandido").textContent =
        polinomioExpandido;

    document.getElementById("valorInterpolado").textContent =
        formatearNumero(resultadoFinal);

    document.getElementById("numeroPuntos").textContent =
        puntos.length;

    resultado.style.display = "block";

    // Generamos la grafica
    try {

        // Funcion del polinomio interpolante
        const polinomioLagrange = (x) => {

            let suma = 0;

            for (let i = 0; i < puntos.length; i++) {

                let Li = 1;

                for (let j = 0; j < puntos.length; j++) {

                    if (i !== j) {
                        Li *= (x - puntos[j].x) /
                            (puntos[i].x - puntos[j].x);
                    }
                }

                suma += puntos[i].y * Li;
            }

            return suma;
        };

        // Definimos el rango de la grafica
        const valoresX = puntos.map(punto => punto.x);

        const minimoPuntos = Math.min(...valoresX);
        const maximoPuntos = Math.max(...valoresX);

        const distancia = maximoPuntos - minimoPuntos;
        const margen = distancia === 0 ? 1 : distancia * 0.2;

        const minimo = minimoPuntos - margen;
        const maximo = maximoPuntos + margen;

        // Datos del polinomio
        const datosPolinomio = generarMuestrasFuncion(
            polinomioLagrange,
            minimo,
            maximo,
            200
        );

        const conjuntos = [
            {
                label: "Polinomio interpolante",
                data: datosPolinomio,
                showLine: true,
                pointRadius: 0,
                borderColor: "#2563eb",
                backgroundColor: "transparent"
            },
            {
                label: "Puntos originales",
                data: puntos.map(punto => ({
                    x: punto.x,
                    y: punto.y
                })),
                showLine: false,
                pointRadius: 6,
                backgroundColor: "#16a34a"
            },
            {
                label: "Valor interpolado",
                data: [{
                    x: xInterpolar,
                    y: resultadoFinal
                }],
                showLine: false,
                pointRadius: 7,
                backgroundColor: "#f59e0b"
            }
        ];

        // Si se escribio la funcion original, tambien la graficamos
        const expresion = document
            .getElementById("funcionLagrange")
            .value.trim();

        if (expresion !== "") {

            const funcionOriginal = (x) =>
                math.evaluate(expresion, { x: x });

            const datosOriginales = generarMuestrasFuncion(
                funcionOriginal,
                minimo,
                maximo,
                200
            );

            conjuntos.unshift({
                label: "Funcion original f(x)",
                data: datosOriginales,
                showLine: true,
                pointRadius: 0,
                borderColor: "#dc2626",
                borderDash: [6, 4],
                backgroundColor: "transparent"
            });
        }

        dibujarGraficaNumerica(
            "Comparacion de la funcion y el polinomio de Lagrange",
            conjuntos
        );

    } catch (error) {

        console.error("No se pudo generar la grafica:", error);

    }
}


// Formato de numeros
function formatearNumero(numero) {

    if (!Number.isFinite(numero)) {
        return "No definido";
    }

    return Number(numero).toFixed(8);
}
