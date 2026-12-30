# Lectura de la cuenca y datos medidos

Esta versión mantiene el cálculo de la rama `mejora-mapa-vida` con cierre el 28 de diciembre de 2026 a las 23:00, hora de Chile. El aviso del mapa indica hasta qué día se usaron muestras para el cálculo. La grilla puede contener mediciones más recientes. Una observación adicional por sí sola no modifica la simulación.

## Ubicación y privacidad

La lupa permite consultar coordenadas en orden latitud, longitud. El selector de localidades y puntos usa referencias de la cuenca y centros de localidad de OpenStreetMap. Las distancias al río y a los canales son aproximadas, en línea recta. Las series corresponden a puntos del modelo. Para canales, la banda P05–P95 traslada la incertidumbre de la toma según el tiempo de viaje supuesto. No cuantifica la incertidumbre hidráulica del canal. La ficha también identifica la muestra georreferenciada más cercana disponible para el parámetro.

«Mi ubicación» solicita permiso al navegador. La app procesa las coordenadas del dispositivo localmente. Al enviar una dirección escrita, si no se reconoce como referencia local, se consulta a Photon. Para usar Nominatim, la instalación puede definir `window.CERCANIA_NOMINATIM` con la URL HTTPS de un proxy propio antes de cargar `cercania.js`. El operador debe configurar atribución, identificación, cuota y caché según las condiciones del proveedor. La rama no instala un servidor.

## Mediciones

El archivo `analisis/data/medidas29.zip` conserva una copia de consulta de [la revisión del 29 de diciembre](https://github.com/miguelcarcamov/mapocho_sim/tree/34a2d40a49cc555272791a1b7ed83f97eda2df91/data). Contiene `data/sma/mediciones.csv`, `data/sma/documentos.json`, `data/dga_linea/los_almendros.csv` y su archivo de metadatos. Se empaquetaron sin modificar el contenido y sin los directorios. La grilla reúne estos resultados con fuentes de terceros del panel. Los análisis entregados a la SMA tienen corte al 28 de diciembre. La telemetría de Los Almendros llega al 29 a las 07:44. Una celda vacía significa que falta una muestra del parámetro para ese lugar y fecha. El signo < conserva el límite informado. Los detalles incluyen las fuentes y los criterios de selección.

La SMA renumeró anexos. El generador asocia la lista de documentos y las referencias de los registros territoriales por su URL permanente. Los insumos y el índice de la calibración se conservan por separado. La comparación independiente del cobre en el Maipo procede de [la revisión del aviso de validación](https://github.com/miguelcarcamov/mapocho_sim/commit/9102835) correspondiente a la misma calibración de esta rama.

## Navegación y lectura

- En la web, «Compartir vista» forma una URL del sitio que aloja el panel. El enlace incluye la hora, el parámetro y el punto del modelo, la pestaña, el organismo seleccionado o la celda de la grilla y el paso del recorrido cuando corresponde. Excluye la ruta privada del archivo, el texto del buscador y las coordenadas del dispositivo. Compartir un punto del modelo revela el punto elegido.
- Al abrir el archivo local, quien recibe el enlace debe tener el panel. Puede pegarlo en «Compartir vista» y elegir «Abrir». Los botones de mensajería preparan el texto para que la persona decida si lo envía.
- El control Aa guarda las preferencias de tamaño y tema en el navegador si admite almacenamiento. La grilla admite flechas, Inicio y Fin. El recorrido de seis pasos acepta teclado. Las tablas desplegables de los gráficos interactivos clásicos muestran los valores que entrega cada gráfico al mover el puntero.
- En «Método y fuentes», «Qué ha cambiado» compara sucesivamente 15 cortes publicados con cambios de masa hasta el corte E7 de esta versión. Las fechas son de integración en la rama principal. La magnitud acumulada también depende de la ventana de simulación y de los datos incorporados. Véanse `analisis/cifras_texto.py` y `analisis/archivar_historial.py`.
- Las imágenes, fuentes y criterios de identificación se explican en [la guía de campo](biodiversidad/GUIA.md).

## Luz del mapa y respuestas

El fondo Automático sigue la hora de Santiago que indica la línea de tiempo. Combina los dos mapas locales con transiciones aproximadas entre las 05:30 y las 07:30 y entre las 19:45 y las 21:45. El efecto es visual y está pensado para el período de noviembre y diciembre de 2026. Los escenarios que solo tienen tiempo transcurrido mantienen el fondo claro. Al abrir el panel siempre se activa Automático. Los fondos fijos se mantienen solo en la sesión actual y pueden desactivarse pulsando «Activar auto». El atajo «Ir a» elige la hora de los datos, mantiene el día y cambia con la disponibilidad de la simulación. Los mapas de canales y de desembocadura siguen el reloj del río y la vista de deriva detallada tiene su propio reloj. El tema de lectura es independiente.

Las tarjetas de Recuperación y la tabla técnica complementan las observaciones del cálculo con las muestras posteriores de la grilla hasta el fin del mapa. El manganeso, el cobre y el sulfato se consultan en laboratorio y el pH en terreno. Se conservan las fechas de las muestras y la hora de cada estimación. Los resultados con signos de desigualdad se consultan en la grilla y quedan fuera de esta comparación puntual.

La fecha central es el primer día en que la curva de manganeso ya disponible queda en o bajo el máximo medido localmente del 21 al 24 de noviembre. En el San Francisco se leen los primeros 90 días. Junta Molina usa el escenario intermedio de la proyección estacional. Cuando la proyección comienza dentro del rango se indica expresamente. El cruce depende del escenario y puede ser transitorio. No demuestra una recuperación ecológica, una tendencia sostenida ni el cumplimiento de un límite de uso del agua.

Las fuentes de Cultivos y Salud son el [reporte del Gobierno](https://www.gob.cl/reportemapocho/), la [Minuta 15 de ACHIPIA](https://www.achipia.gob.cl/wp-content/uploads/2026/12/Minuta-Tecnica-N%C2%B015-actualizada-27-12.pdf), el [Minsal](https://www.minsal.cl/ministerio-de-salud-restringe-venta-de-lechugas-solo-del-predio-donde-se-detecto-muestra-contaminada/) y la [SISS](https://www.siss.gob.cl/589/w3-article-24075.html). El dato de Las Mercedes procede de la muestra ANAM del 26 de diciembre a las 17:00. La clasificación general de ACHIPIA y la comparación puntual con la NCh 1333 tienen alcances diferentes. Las URL y valores adicionales se guardan en `analisis/data/respuestas29.json`.

## Suelo agrícola y sedimentos

Las fechas de cruce solo describen concentraciones en el agua. Para el suelo se muestra la [campaña que reportó ACHIPIA](https://www.achipia.gob.cl/wp-content/uploads/2026/12/Minuta-Tecnica-N%C2%B015-actualizada-27-12.pdf#page=21), sección «El estado medido del suelo». Son nueve mediciones de cobre del 10 al 15 de diciembre, anteriores al episodio del 19 y 20. La mediana de la cuenca del Mapocho Bajo es una referencia regional. La diferencia no es atribuible al derrame según ACHIPIA. Ni esa comparación ni las concentraciones en el agua permiten fechar la recuperación de un predio.

La [Sociedad Chilena de la Ciencia del Suelo](https://schcs.cl/declaracion-publica-ante-las-descargas-de-la-mina-los-bronces-al-rio-mapocho/) advierte que los metales podrían permanecer durante años y recomienda seguimiento de largo plazo. La tarjeta de sedimentos toma los tres valores de `anual_escenarios.vida_media_anios` del modelo de Junta Molina. Cuantifican el tiempo supuesto para que el aporte del lecho disminuya a la mitad y no fijan un plazo de recuperación.

## Verificación

Después de la compilación habitual se pueden ejecutar desde la raíz del repositorio las pruebas opcionales de Chromium con Playwright. Para un ejecutable local, definir la variable de entorno `CHROMIUM`.

```bash
python panel/verificar_interfaz.py panel/index.html
python panel/verificar_recorrido.py panel/index.html
python panel/verificar_respuestas.py panel/index.html
```
