
// Herramientas para graficar los metodos numericos

function generarMuestrasFuncion(funcion, minimo, maximo, cantidad = 180) {
    const datos = [];
    const paso = (maximo - minimo) / cantidad;

    for (let i = 0; i <= cantidad; i++) {
        const x = minimo + paso * i;
        let y = null;

        try {
            const valor = funcion(x);

            if (Number.isFinite(valor) && Math.abs(valor) < 1e12) {
                y = valor;
            }
        } catch (error) {
            y = null;
        }

        datos.push({ x, y });
    }

    return datos;
}

function dibujarGraficaNumerica(titulo, conjuntos) {
    if (typeof Chart === "undefined") {
        console.error("No se pudo cargar Chart.js");
        return;
    }

    let contenedor = document.getElementById("contenedorGrafica");

    if (!contenedor) {
        contenedor = document.createElement("div");
        contenedor.id = "contenedorGrafica";
        contenedor.style.cssText =
            "margin-top:25px;padding:20px;background:white;border-radius:12px;";

        contenedor.innerHTML = `
            <h3 style="color:#173b70;text-align:center;">
                Grafica del metodo
            </h3>
            <div style="height:360px;position:relative;">
                <canvas id="graficaMetodo"></canvas>
            </div>
        `;

        const resultado = document.getElementById("resultado");

        if (resultado) {
            resultado.insertAdjacentElement("afterend", contenedor);
        } else {
            document.querySelector(".calculadora").appendChild(contenedor);
        }
    }

    const canvas = document.getElementById("graficaMetodo");

    if (window.graficaMetodoActual) {
        window.graficaMetodoActual.destroy();
    }

    window.graficaMetodoActual = new Chart(canvas, {
        type: "scatter",
        data: {
            datasets: conjuntos
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: titulo
                },
                legend: {
                    position: "bottom"
                }
            },
            scales: {
                x: {
                    type: "linear",
                    title: {
                        display: true,
                        text: "x"
                    }
                },
                y: {
                    title: {
                        display: true,
                        text: "f(x)"
                    }
                }
            }
        }
    });
}
