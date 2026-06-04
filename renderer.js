const formCalificaciones = document.getElementById('formCalificaciones');
const cuenta = document.getElementById('cuenta');
const nombre = document.getElementById('nombre');
const asignatura = document.getElementById('asignatura');
const parcial1 = document.getElementById('parcial1');
const parcial2 = document.getElementById('parcial2');
const parcial3 = document.getElementById('parcial3');
const btnGuardar = document.getElementById('btnGuardar');
const btnLimpiar = document.getElementById('btnLimpiar');
const buscarNombre = document.getElementById('buscarNombre');
const tablaCalificaciones = document.getElementById('tablaCalificaciones');

const contadorEstudiantes = document.getElementById('contadorEstudiantes');
const totalAprobados = document.getElementById('totalAprobados');
const totalReprobados = document.getElementById('totalReprobados');
const promedioGeneral = document.getElementById('promedioGeneral');

let registros = [];
let indiceEditando = null;

formCalificaciones.addEventListener('submit', guardarRegistro);
btnLimpiar.addEventListener('click', limpiarFormulario);
buscarNombre.addEventListener('input', renderizarTabla);
tablaCalificaciones.addEventListener('click', manejarAccionesTabla);

function guardarRegistro(evento) {
  evento.preventDefault();

  const datos = obtenerDatosFormulario();

  if (!validarDatos(datos)) {
    return;
  }

  const promedio = calcularPromedio(datos.nota1, datos.nota2, datos.nota3);
  const estado = obtenerEstado(promedio);

  const nuevoRegistro = {
    cuenta: datos.cuenta,
    nombre: datos.nombre,
    asignatura: datos.asignatura,
    nota1: datos.nota1,
    nota2: datos.nota2,
    nota3: datos.nota3,
    promedio,
    estado
  };

  if (indiceEditando === null) {
    registros.push(nuevoRegistro);
  } else {
    registros[indiceEditando] = nuevoRegistro;
    indiceEditando = null;
    btnGuardar.textContent = 'Agregar registro';
  }

  limpiarFormulario();
  renderizarTabla();
  actualizarResumen();
}

function obtenerDatosFormulario() {
  return {
    cuenta: cuenta.value.trim(),
    nombre: nombre.value.trim(),
    asignatura: asignatura.value.trim(),
    nota1: Number(parcial1.value),
    nota2: Number(parcial2.value),
    nota3: Number(parcial3.value),
    nota1Texto: parcial1.value.trim(),
    nota2Texto: parcial2.value.trim(),
    nota3Texto: parcial3.value.trim()
  };
}

function validarDatos(datos) {
  if (
    datos.cuenta === '' ||
    datos.nombre === '' ||
    datos.asignatura === '' ||
    datos.nota1Texto === '' ||
    datos.nota2Texto === '' ||
    datos.nota3Texto === ''
  ) {
    alert('No se permiten campos vacíos. Complete toda la información.');
    return false;
  }

  if (!validarNota(datos.nota1) || !validarNota(datos.nota2) || !validarNota(datos.nota3)) {
    alert('Las notas deben estar entre 0 y 100.');
    return false;
  }

  return true;
}

function validarNota(nota) {
  return !Number.isNaN(nota) && nota >= 0 && nota <= 100;
}

function calcularPromedio(nota1, nota2, nota3) {
  return Number(((nota1 + nota2 + nota3) / 3).toFixed(2));
}

function obtenerEstado(promedio) {
  return promedio >= 70 ? 'Aprobado' : 'Reprobado';
}

function renderizarTabla() {
  const textoBusqueda = buscarNombre.value.trim().toLowerCase();

  const registrosFiltrados = registros
    .map((registro, indiceOriginal) => ({ ...registro, indiceOriginal }))
    .filter(registro => registro.nombre.toLowerCase().includes(textoBusqueda));

  tablaCalificaciones.innerHTML = '';

  if (registrosFiltrados.length === 0) {
    tablaCalificaciones.innerHTML = `
      <tr>
        <td colspan="9" class="sin-datos">No hay registros para mostrar.</td>
      </tr>
    `;
    return;
  }

  registrosFiltrados.forEach(registro => {
    const fila = document.createElement('tr');

    fila.innerHTML = `
      <td>${registro.cuenta}</td>
      <td>${registro.nombre}</td>
      <td>${registro.asignatura}</td>
      <td>${registro.nota1}</td>
      <td>${registro.nota2}</td>
      <td>${registro.nota3}</td>
      <td>${registro.promedio}</td>
      <td>
        <span class="estado ${registro.estado === 'Aprobado' ? 'estado-aprobado' : 'estado-reprobado'}">
          ${registro.estado}
        </span>
      </td>
      <td>
        <button class="btn btn-editar" data-accion="editar" data-indice="${registro.indiceOriginal}">Editar</button>
        <button class="btn btn-eliminar" data-accion="eliminar" data-indice="${registro.indiceOriginal}">Eliminar</button>
      </td>
    `;

    tablaCalificaciones.appendChild(fila);
  });
}

function manejarAccionesTabla(evento) {
  const boton = evento.target.closest('button');

  if (!boton) {
    return;
  }

  const accion = boton.dataset.accion;
  const indice = Number(boton.dataset.indice);

  if (accion === 'editar') {
    editarRegistro(indice);
  }

  if (accion === 'eliminar') {
    eliminarRegistro(indice);
  }
}

function editarRegistro(indice) {
  const registro = registros[indice];

  cuenta.value = registro.cuenta;
  nombre.value = registro.nombre;
  asignatura.value = registro.asignatura;
  parcial1.value = registro.nota1;
  parcial2.value = registro.nota2;
  parcial3.value = registro.nota3;

  indiceEditando = indice;
  btnGuardar.textContent = 'Guardar cambios';
  cuenta.focus();
}

function eliminarRegistro(indice) {
  const confirmar = confirm('¿Desea eliminar este registro?');

  if (!confirmar) {
    return;
  }

  registros.splice(indice, 1);

  if (indiceEditando === indice) {
    limpiarFormulario();
  }

  if (indiceEditando !== null && indice < indiceEditando) {
    indiceEditando--;
  }

  renderizarTabla();
  actualizarResumen();
}

function actualizarResumen() {
  const cantidadEstudiantes = registros.length;
  const aprobados = registros.filter(registro => registro.estado === 'Aprobado').length;
  const reprobados = registros.filter(registro => registro.estado === 'Reprobado').length;

  const sumaPromedios = registros.reduce((suma, registro) => suma + registro.promedio, 0);
  const promedioClase = cantidadEstudiantes === 0 ? 0 : sumaPromedios / cantidadEstudiantes;

  contadorEstudiantes.textContent = cantidadEstudiantes;
  totalAprobados.textContent = aprobados;
  totalReprobados.textContent = reprobados;
  promedioGeneral.textContent = promedioClase.toFixed(2);
}

function limpiarFormulario() {
  formCalificaciones.reset();
  indiceEditando = null;
  btnGuardar.textContent = 'Agregar registro';
}

renderizarTabla();
actualizarResumen();