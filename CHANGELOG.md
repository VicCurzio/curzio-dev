# Changelog

Que cambio en el sitio para quien lo visita, lo mas nuevo arriba. Los detalles
internos quedan en los commits. Una version se cierra con
`npm run release -- patch | minor | major`.

## Sin publicar

### Nuevo

- Las dos portadas, en espanol y en ingles.
- El sitio es una planilla que se vuelve sistema: en la portada la misma
  cobranza se ve como un Excel desordenado y como un sistema, y todas las
  secciones se mueven. Abajo hay un boton que pausa las animaciones.
- Casos con captura real: Dovvy., Cicare y Dial Sport, y seis trabajos mas.
- Contacto por WhatsApp, ademas del formulario, que envia sin depender del
  programa de correo de quien escribe.
- Imagen para compartir, una por idioma, que dice que se ofrece. Y favicon.

### Arreglado

- El formulario confirma solo si el servicio acepto el mensaje. Si falla, o si
  nadie contesta en 15 segundos, conserva lo escrito y ofrece el correo y
  WhatsApp con un clic. Tambien se manda si el JavaScript no carga.
- El formulario avisa que campo falta y que paso con el envio, tambien a
  quien navega con teclado o con lector de pantalla.
- Un lector de pantalla avisa que el mensaje se esta enviando.
- El texto de ejemplo del formulario se lee mejor.
- Pasados los primeros segundos, la pagina ya no se acomoda sola mientras
  alguien la lee con un lector de pantalla.
- En el telefono, el menu ya no queda fijo arriba: deja la pantalla entera
  para el contenido. En pantallas mas anchas sigue fijo y no tapa la seccion a
  la que se salta.
