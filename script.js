
// ==================== CONFIGURACIÓN ====================

// Número de WhatsApp de la empresa
const WHATSAPP = "573052702340";

// Clave de almacenamiento del carrito
const CLAVE_CARRITO = "aditaequipos_carrito_v2";

// Seleccionar elementos mediante su ID
const seleccionar = id => document.getElementById(id);

const contenedor = seleccionar("productos-carrito");
const vacio = contenedor?.innerHTML || "";
const dialogo = seleccionar("detalle");

let referenciaActual = null;
let tiempoNotificacion;


// ==================== ALMACENAMIENTO ====================

// Recuperar los productos guardados
function cargarCarrito() {

    try {

        const datos = JSON.parse(
            localStorage.getItem(CLAVE_CARRITO)
        );

        if (!Array.isArray(datos)) {
            return [];
        }

        const resultado = [];

        // Validar las referencias y cantidades
        for (const item of datos) {

            if (
                item &&
                Object.hasOwn(CATALOGO, item.id) &&
                Number.isInteger(item.cantidad) &&
                item.cantidad > 0 &&
                item.cantidad <= 999 &&
                !resultado.some(p => p.id === item.id)
            ) {

                resultado.push({
                    id: item.id,
                    cantidad: item.cantidad
                });

            }

        }

        return resultado;

    } catch {

        return [];

    }

}

let carrito = cargarCarrito();


// ==================== ACTUALIZAR CARRITO ====================

// Guardar los cambios y actualizar la interfaz
function actualizarCarrito() {

    try {

        localStorage.setItem(
            CLAVE_CARRITO,
            JSON.stringify(carrito)
        );

    } catch {

        console.warn("No se pudo guardar el carrito.");

    }

    mostrarCarrito();

}


// ==================== NOTIFICACIONES ====================

// Mostrar avisos temporales
function notificar(mensaje) {

    const aviso = seleccionar("notificacion");

    if (!aviso) {
        return;
    }

    clearTimeout(tiempoNotificacion);

    aviso.textContent = mensaje;

    aviso.classList.add("show");

    // Ocultar después de tres segundos
    tiempoNotificacion = setTimeout(() => {

        aviso.classList.remove("show");

    }, 3000);

}


// ==================== AÑADIR PRODUCTOS ====================

// Añadir referencias o aumentar cantidades
function agregar(id, input) {

    if (!Object.hasOwn(CATALOGO, id)) {
        return false;
    }

    const cantidad = Number(input.value);

    // Validar la cantidad ingresada
    if (
        !Number.isInteger(cantidad) ||
        cantidad < 1 ||
        cantidad > 999
    ) {

        alert("Ingresa una cantidad entera entre 1 y 999.");

        input.focus();

        return false;

    }

    const existente = carrito.find(p => p.id === id);

    // Comprobar el límite de unidades
    if (existente && existente.cantidad + cantidad > 999) {

        alert("El máximo es 999 unidades por referencia.");

        return false;

    }

    // Actualizar o crear el producto
    if (existente) {

        existente.cantidad += cantidad;

    } else {

        carrito.push({
            id,
            cantidad
        });

    }

    actualizarCarrito();

    input.value = 1;

    notificar("Producto añadido al carrito.");

    return true;

}

// Activar los botones del catálogo
document.querySelectorAll("[data-agregar]").forEach(boton => {

    boton.disabled = false;

    boton.addEventListener("click", () => {

        const tarjeta = boton.closest(".product-card");
        const input = tarjeta.querySelector("input");

        agregar(boton.dataset.agregar, input);

    });

});


// ==================== MOSTRAR CARRITO ====================

function mostrarCarrito() {

    // Calcular el total de unidades
    const unidades = carrito.reduce((suma, p) => {

        return suma + p.cantidad;

    }, 0);

    // Actualizar el contador del encabezado
    document.querySelectorAll(".count").forEach(el => {

        el.textContent = unidades;

    });

    if (!contenedor) {
        return;
    }

    // Actualizar el resumen del pedido
    seleccionar("total-referencias").textContent = carrito.length;

    seleccionar("total-unidades").textContent = unidades;

    seleccionar("enviar-pedido").disabled = carrito.length === 0;

    // Mostrar el estado del carrito
    contenedor.className = carrito.length
        ? "cart-items"
        : "empty-cart";

    contenedor.innerHTML = carrito.length
        ? ""
        : vacio;

    // Crear una tarjeta por cada producto
    carrito.forEach(item => {

        const producto = CATALOGO[item.id];

        const fila = document.createElement("article");

        fila.className = "cart-item";

        fila.innerHTML = `

            <img alt="">

            <div class="cart-product-info">

                <h3></h3>

                <p>Precio por cotizar</p>

            </div>

            <div class="cart-quantity">

                <button type="button"
                        class="menos"
                        aria-label="Disminuir">
                    −
                </button>

                <span></span>

                <button type="button"
                        class="mas"
                        aria-label="Aumentar">
                    +
                </button>

            </div>

            <button type="button" class="remove-product">
                Eliminar
            </button>

        `;

        // Insertar los datos del producto
        fila.querySelector("img").src = producto.imagen;

        fila.querySelector("h3").textContent = producto.nombre;

        fila.querySelector(".cart-quantity span").textContent =
            item.cantidad;

        // Controlar los límites de cantidad
        fila.querySelector(".menos").disabled =
            item.cantidad === 1;

        fila.querySelector(".mas").disabled =
            item.cantidad === 999;

        // Disminuir cantidad
        fila.querySelector(".menos").onclick = () => {

            if (item.cantidad > 1) {

                item.cantidad--;

                actualizarCarrito();

            }

        };

        // Aumentar cantidad
        fila.querySelector(".mas").onclick = () => {

            if (item.cantidad < 999) {

                item.cantidad++;

                actualizarCarrito();

            }

        };

        // Eliminar producto
        fila.querySelector(".remove-product").onclick = () => {

            carrito = carrito.filter(p => p.id !== item.id);

            actualizarCarrito();

            notificar("Producto eliminado del carrito.");

        };

        contenedor.appendChild(fila);

    });

}


// ==================== VENTANA FLOTANTE ====================

// Mostrar la información técnica del martillo
function abrirDetalle(id) {

    const producto = CATALOGO[id];

    if (!dialogo || !producto) {
        return;
    }

    referenciaActual = id;

    // Insertar la información del producto
    seleccionar("detalle-titulo").textContent =
        producto.nombre;

    seleccionar("detalle-linea").textContent =
        `${producto.linea} · ${producto.tipo}`;

    seleccionar("detalle-descripcion").textContent =
        producto.descripcion;

    seleccionar("detalle-imagen").src =
        producto.imagen;

    seleccionar("detalle-imagen").alt =
        producto.nombre;

    seleccionar("detalle-original").href =
        producto.original;

    seleccionar("detalle-fuente").textContent =
        producto.fuente;

    seleccionar("detalle-cantidad").value = 1;

    // Limpiar la ficha anterior
    const ficha = seleccionar("detalle-ficha");

    ficha.replaceChildren();

    // Generar las especificaciones técnicas
    Object.entries(producto.ficha).forEach(([nombre, valor]) => {

        const fila = document.createElement("div");

        const dt = document.createElement("dt");

        const dd = document.createElement("dd");

        dt.textContent = nombre;

        dd.textContent = valor;

        fila.append(dt, dd);

        ficha.appendChild(fila);

    });

    // Abrir la ventana flotante
    dialogo.showModal();

}

// Botones para abrir las fichas técnicas
document.querySelectorAll("[data-detalle]").forEach(boton => {

    boton.addEventListener("click", () => {

        abrirDetalle(boton.dataset.detalle);

    });

});

// Cerrar mediante el botón X
seleccionar("cerrar-detalle")?.addEventListener("click", () => {

    dialogo.close();

});

// Cerrar al hacer clic fuera de la ventana
dialogo?.addEventListener("click", evento => {

    if (evento.target !== dialogo) {
        return;
    }

    const r = dialogo.getBoundingClientRect();

    if (
        evento.clientX < r.left ||
        evento.clientX > r.right ||
        evento.clientY < r.top ||
        evento.clientY > r.bottom
    ) {

        dialogo.close();

    }

});

// Añadir productos desde la ventana flotante
seleccionar("detalle-agregar")?.addEventListener("click", () => {

    if (
        agregar(
            referenciaActual,
            seleccionar("detalle-cantidad")
        )
    ) {

        dialogo.close();

    }

});



// ==================== VENTANA FLOTANTE ====================

// Abrir la ficha técnica
function abrirDetalle(id) {
  const producto = CATALOGO[id];

  if (!dialogo || !producto) {
    return;
  }

  referenciaActual = id;

  // Información del producto
  seleccionar("detalle-titulo").textContent = producto.nombre;
  seleccionar("detalle-linea").textContent = `${producto.linea} · ${producto.tipo}`;
  seleccionar("detalle-descripcion").textContent = producto.descripcion;
  seleccionar("detalle-fuente").textContent = producto.fuente;

  // Fotografía del producto
  seleccionar("detalle-imagen").src = producto.imagen;
  seleccionar("detalle-imagen").alt = producto.nombre;

  // Cantidad inicial
  seleccionar("detalle-cantidad").value = 1;

  // Limpiar la ficha anterior
  const ficha = seleccionar("detalle-ficha");
  ficha.innerHTML = "";

  // Mostrar las especificaciones
  Object.entries(producto.ficha).forEach(([nombre, valor]) => {
    const fila = document.createElement("div");
    const dt = document.createElement("dt");
    const dd = document.createElement("dd");

    dt.textContent = nombre;
    dd.textContent = valor;

    fila.append(dt, dd);
    ficha.appendChild(fila);
  });

  // Mostrar la ventana flotante
  dialogo.showModal();
}

// Abrir desde los botones del catálogo
document.querySelectorAll("[data-detalle]").forEach(boton => {
  boton.addEventListener("click", () => {
    abrirDetalle(boton.dataset.detalle);
  });
});

// Cerrar mediante la X
seleccionar("cerrar-detalle")?.addEventListener("click", () => {
  dialogo.close();
});

// Cerrar al pulsar fuera de la ventana
dialogo?.addEventListener("click", evento => {
  if (evento.target !== dialogo) {
    return;
  }

  const rectangulo = dialogo.getBoundingClientRect();

  if (
    evento.clientX < rectangulo.left ||
    evento.clientX > rectangulo.right ||
    evento.clientY < rectangulo.top ||
    evento.clientY > rectangulo.bottom
  ) {
    dialogo.close();
  }
});

// Añadir al carrito desde la ficha
seleccionar("detalle-agregar")?.addEventListener("click", () => {
  const cantidad = seleccionar("detalle-cantidad");

  if (agregar(referenciaActual, cantidad)) {
    dialogo.close();
  }
});



// ==================== WHATSAPP ====================

// Generar y preparar el pedido
seleccionar("enviar-pedido")?.addEventListener("click", () => {

    if (!carrito.length) {
        return;
    }

    // Obtener los productos seleccionados
    const lineas = carrito.map((p, i) => {

        return `${i + 1}. ${CATALOGO[p.id].nombre} (${CATALOGO[p.id].tipo})\nCantidad: ${p.cantidad}`;

    });

    // Calcular las unidades totales
    const unidades = carrito.reduce((suma, p) => {

        return suma + p.cantidad;

    }, 0);

    // Construir el mensaje del pedido
    const mensaje =
        `Hola, AditaEquipos SAS.\n\n` +
        `Quisiera cotizar:\n\n` +
        `${lineas.join("\n\n")}\n\n` +
        `Total de referencias: ${carrito.length}\n` +
        `Total de unidades: ${unidades}\n\n` +
        `Por favor, confirmar precios y disponibilidad.`;

    // Generar el enlace de WhatsApp
    const url =
        `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mensaje)}`;

    // Abrir WhatsApp
    window.open(
        url,
        "_blank",
        "noopener,noreferrer"
    );

});


// ==================== SINCRONIZACIÓN ====================

// Actualizar el carrito entre pestañas
window.addEventListener("storage", evento => {

    if (
        evento.key === CLAVE_CARRITO ||
        evento.key === null
    ) {

        carrito = cargarCarrito();

        mostrarCarrito();

    }

});

// Actualizar al regresar a una página
window.addEventListener("pageshow", evento => {

    if (evento.persisted) {

        carrito = cargarCarrito();

        mostrarCarrito();

    }

});

// Mostrar el carrito al iniciar la página
mostrarCarrito();
