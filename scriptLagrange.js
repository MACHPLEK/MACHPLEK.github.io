
// Funcion para calcular automaticamente los valores de f(x)
function rellenarValoresFuncion() {

    const expresion = document.getElementById("funcionLagrange").value.trim();
    const mensaje = document.getElementById("mensaje");

    mensaje.innerHTML = "";

    // Revisamos que se haya escrito una funcion
    if (expresion === "") {
        mensaje.innerHTML =
            "<p class='text-danger'>Escribe la funcion que deseas evaluar.</p>";
        return;
    }

    const entradasX = document.querySelectorAll(".dato-x");
    const entradasY = document.querySelectorAll(".dato-y");

    // Primero revisamos que todos los valores de x esten completos
    for (let i = 0; i < entradasX.length; i++) {

        if (entradasX[i].value.trim() === "") {
            mensaje.innerHTML =
                `<p class='text-danger'>Introduce el valor de x del punto ${i + 1}.</p>`;
            return;
        }
    }

    // Evaluamos la funcion en cada valor de x
    try {

        const resultados = [];

        for (let i = 0; i < entradasX.length; i++) {

            const x = Number(entradasX[i].value);

            const resultado = math.evaluate(expresion, { x: x });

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

        const entradaX = fila.querySelector(".dato-x");
        const entradaY = fila.querySelector(".dato-y");

        entradaX.placeholder = `x${indice}`;
        entradaY.placeholder = `f(x${indice})`;

    });
}


// Metodo de interpolacion de Lagrange
function calcularLagrange() {

    const mensaje = document.getElementById("mensaje");
    const resultado = document.getElementById("resultado");
    const tabla = document.getElementById("tablaResultados");

    // Limpiamos resultados anteriores
    mensaje.innerHTML = "";
    resultado.style.display = "none";
    tabla.innerHTML = "";

    // Obtenemos los puntos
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


    // Variables para el calculo
    let resultadoFinal = 0;
    let polinomioTexto = "P(x) = ";
    const terminos = [];


    // Calculamos cada polinomio base
    for (let i = 0; i < puntos.length; i++) {

        let numerador = 1;
        let denominador = 1;

        let factores = [];

        // Construimos Li(x)
        for (let j = 0; j < puntos.length; j++) {

            if (i !== j) {

                numerador *= (xInterpolar - puntos[j].x);

                denominador *= (puntos[i].x - puntos[j].x);

                factores.push(
                    `(x - ${formatearNumero(puntos[j].x)})`
                );

            }
        }


        // Calculamos el polinomio base en el valor solicitado
        const Li = numerador / denominador;

        // Multiplicamos por el valor de f(xi)
        const termino = puntos[i].y * Li;

        resultadoFinal += termino;


        // Construimos la expresion del polinomio
        let baseTexto;

        if (factores.length === 0) {

            baseTexto = "1";

        } else {

            baseTexto =
                "(" + factores.join(" * ") + ") / (" +
                formatearNumero(denominador) + ")";

        }

        const terminoTexto =
            `(${formatearNumero(puntos[i].y)}) * ${baseTexto}`;

        terminos.push(terminoTexto);


        // Agregamos la fila a la tabla
        const fila = document.createElement("tr");

        fila.innerHTML = `
            <td>${i + 1}</td>
            <td>${baseTexto}</td>
            <td>${formatearNumero(puntos[i].y)}</td>
            <td>${formatearNumero(termino)}</td>
        `;

        tabla.appendChild(fila);

    }


    // Construimos el polinomio completo
    polinomioTexto += terminos.join(" + ");


    // Mostramos los resultados
    document.getElementById("polinomio").textContent =
        polinomioTexto;

    document.getElementById("valorInterpolado").textContent =
        formatearNumero(resultadoFinal);

    document.getElementById("numeroPuntos").textContent =
        puntos.length;

    resultado.style.display = "block";


    // Generamos la grafica
    try {

        // Funcion que evalua el polinomio de Lagrange
        const polinomioLagrange = (x) => {

            let suma = 0;

            for (let i = 0; i < puntos.length; i++) {

                let Li = 1;

                for (let j = 0; j < puntos.length; j++) {

                    if (i !== j) {

                        Li *=
                            (x - puntos[j].x) /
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

        const margen = distancia === 0
            ? 1
            : distancia * 0.2;

        const minimo = minimoPuntos - margen;
        const maximo = maximoPuntos + margen;


        // Obtenemos los puntos de la curva
        const datosPolinomio = generarMuestrasFuncion(
            polinomioLagrange,
            minimo,
            maximo,
            200
        );


        // Dibujamos la grafica
        dibujarGraficaNumerica(
            "Interpolación mediante el método de Lagrange",
            [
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
                    data: [
                        {
                            x: xInterpolar,
                            y: resultadoFinal
                        }
                    ],
                    showLine: false,
                    pointRadius: 7,
                    backgroundColor: "#f59e0b"
                }
            ]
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
