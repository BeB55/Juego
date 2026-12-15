# 🎮 Pixel Quest

Literal es un juego hecho pura y exclusivamente por y para meme interno

## 🕹️ Cómo jugar

* **Moverse:** Flechas del teclado / `A` `D`
* **Saltar:**  Barra espaciadora

Al iniciar aparece el menu principal. Durante la partida, pulsa `Escape` o el boton de pausa para abrir el menu de pausa. Desde **Ajustes** puedes regular los volumenes general, de efectos y de musica, reasignar las teclas principales y activar o desactivar la pantalla completa del ejecutable. Los ajustes se guardan en este navegador. La ventana se abre en un tamano compacto y el juego ajusta su escala al espacio disponible sin deformarse. Recoger todas las gemas otorga un bonus de 500 puntos.

## 🎨 Textura de plataformas

La textura esta en `assets/platform-texture.png` y se repite para cubrir las plataformas. Puedes reemplazarla con un PNG exportado desde Luna Paint. Conserva una franja de cesped de 4 pixeles en la parte superior para que las plataformas pequenas se vean bien.

El sprite del jugador se carga desde `assets/Martincito.png` y debe conservar el tamano de 12 x 16 pixeles con fondo transparente.

Al entrar en la zona secreta se usa `assets/Martincito ssj1.png` y se superpone el simbolo transparente de `assets/shalom-overlay.png` en el pecho. `assets/shalom.png` se conserva como original.

## 🎵 Audio propio

La musica del menu es `assets/audio/music/MAP-pixel-progression-1x.mp3`. El nivel 1 usa `assets/audio/music/Level-1-1.mp3`; esa pista se pausa al entrar en la zona secreta y continua al salir.

Guarda las pistas de musica en `assets/audio/music/` y los efectos en `assets/audio/effects/`. Agrega los archivos a esas carpetas fuente; el empaquetado los copiara a `resources/assets/`.

## 📥 Descarga (Windows)

1. Ve a la sección de **[Releases](../../releases)** en este repositorio.
2. Descarga el archivo `PixelQuest-release.zip` de la última versión.
3. Extrae `PixelQuest-win_x64.exe`; los recursos del juego ya están incluidos en el ejecutable.
4. Haz doble clic en el ejecutable para empezar a jugar.


## 💻 Tecnologías usadas

* HTML5, CSS3 y JavaScript
* [Neutralinojs](https://js.org) (empaquetado de escritorio ligero)
