
function agregarTexto(id, texto) {
    const input = document.getElementById(id);
    input.value += texto;
    input.focus();
}


// Metodo de Simpson 1/3 y 3/8
function calcularSimpson() {

    const funcionTexto = document.getElementById("funcion").value.trim();
    const metodo = document.getElementById("metodo").value;

    const a = Number(document.getElementById("limiteA").value);
    const b = Number(document.getElementById("limiteB").value);
    const n = Number(document.getElementById("subintervalos").value);

    const mensaje = document.getElementById("mensaje");
    const resultado = document.getElementById("resultado");
    const tabla = document.getElementById("tablaResultados");

    // Limpiamos resultados anteriores
    mensaje.innerHTML = "";
    resultado.style.display = "none";
    tabla.innerHTML = "";

    // Validamos la funcion
    if (funcionTexto === "") {
        mensaje.innerHTML =
            "<p class='text-danger'>Ingresa una función f(x).</p>";
        return;
    }

    // Validamos los limites
    if (
        document.getElementById("limiteA").value.trim() === "" ||
        document.getElementById("limiteB").value.trim() === "" ||
        !Number.isFinite(a) ||
        !Number.isFinite(b)
    ) {
        mensaje.innerHTML =
            "<p class='text-danger'>Ingresa limites de integración validos.</p>";
        return;
    }

    if (b <= a) {
        mensaje.innerHTML =
            "<p class='text-danger'>El limite superior debe ser mayor que el inferior.</p>";
        return;
    }

    // Validamos el numero de subintervalos
    if (
        document.getElementById("subintervalos").value.trim() === "" ||
        !Number.isInteger(n) ||
        n <= 0
    ) {
        mensaje.innerHTML =
            "<p class='text-danger'>El numero de subintervalos debe ser un entero positivo.</p>";
        return;
    }

    // Condiciones de cada metodo
    if (metodo === "13" && n % 2 !== 0) {
        mensaje.innerHTML =
            "<p class='text-danger'>Para Simpson 1/3, el numero de subintervalos debe ser par.</p>";
        return;
    }

    if (metodo === "38" && n % 3 !== 0) {
        mensaje.innerHTML =
            "<p class='text-danger'>Para Simpson 3/8, el numero de subintervalos debe ser multiplo de 3.</p>";
        return;
    }

    // Convertimos la expresion en una funcion matematica
    let funcion;

    try {
        funcion = math.parse(funcionTexto);
    } catch (error) {
        mensaje.innerHTML =
            "<p class='text-danger'>La funcion no es valida. Revisa la expresion.</p>";
        return;
    }

    // Calculamos el tamaño de cada subintervalo
    const h = (b - a) / n;

    let suma = 0;
    const puntosGrafica = [];
    const evaluaciones = [];

    // Evaluamos todos los puntos antes de mostrar resultados
    for (let i = 0; i <= n; i++) {

        const xi = a + i * h;
        let fxi;

        try {
            fxi = funcion.evaluate({ x: xi });
        } catch (error) {
            mensaje.innerHTML =
                "<p class='text-danger'>No se pudo evaluar la funcion en uno de los puntos.</p>";
            return;
        }

        // Comprobamos que el resultado sea un numero real y finito
        if (typeof fxi !== "number" || !Number.isFinite(fxi)) {
            mensaje.innerHTML =
                `<p class='text-danger'>La funcion no tiene un valor real valido en x = ${formatearNumero(xi)}.</p>`;
            return;
        }

        // Calculamos el coeficiente correspondiente
        let coeficiente;

        if (i === 0 || i === n) {

            coeficiente = 1;

        } else if (metodo === "13") {

            // Simpson 1/3: alterna 4 y 2
            coeficiente = i % 2 === 0 ? 2 : 4;

        } else {

            // Simpson 3/8: coeficientes 3 y 2
            coeficiente = i % 3 === 0 ? 2 : 3;

        }

        const producto = coeficiente * fxi;

        suma += producto;

        evaluaciones.push({
            i: i,
            x: xi,
            fx: fxi,
            coeficiente: coeficiente,
            producto: producto
        });

        puntosGrafica.push({
            x: xi,
            y: fxi
        });
    }

    // Aplicamos la formula del metodo seleccionado
    let resultadoFinal;

    if (metodo === "13") {

        resultadoFinal = (h / 3) * suma;

        document.getElementById("metodoUsado").textContent =
            "Simpson 1/3";

        document.getElementById("formulaSimpson").textContent =
            "Integral aproximada = (h / 3) × suma de coeficientes y productos.";

    } else {

        resultadoFinal = (3 * h / 8) * suma;

        document.getElementById("metodoUsado").textContent =
            "Simpson 3/8";

        document.getElementById("formulaSimpson").textContent =
            "Integral aproximada = (3h / 8) × suma de coeficientes y productos.";

    }

    // Comprobamos que el resultado sea valido
    if (!Number.isFinite(resultadoFinal)) {
        mensaje.innerHTML =
            "<p class='text-danger'>No se pudo obtener un resultado valido.</p>";
        return;
    }

    // Creamos la tabla de procedimiento
    evaluaciones.forEach(punto => {

        const fila = document.createElement("tr");

        fila.innerHTML = `
            <td>${punto.i}</td>
            <td>${formatearNumero(punto.x)}</td>
            <td>${formatearNumero(punto.fx)}</td>
            <td>${punto.coeficiente}</td>
            <td>${formatearNumero(punto.producto)}</td>
        `;

        tabla.appendChild(fila);

    });

    // Mostramos los resultados
    document.getElementById("valorH").textContent =
        formatearNumero(h);

    document.getElementById("resultadoIntegral").textContent =
        formatearNumero(resultadoFinal);

    resultado.style.display = "block";

    // Generamos la grafica
    try {

        const muestrasFuncion = generarMuestrasFuncion(
            (x) => funcion.evaluate({ x: x }),
            a,
            b
        );

        dibujarGraficaNumerica("Grafica del metodo de Simpson", [
            {
                label: "Funcion f(x)",
                data: muestrasFuncion,
                showLine: true,
                pointRadius: 0,
                borderColor: "#174ea6",
                borderWidth: 2
            },
            {
                label: "Puntos evaluados",
                data: puntosGrafica,
                showLine: false,
                pointRadius: 5,
                backgroundColor: "#e67e22",
                borderColor: "#e67e22"
            }
        ]);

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
