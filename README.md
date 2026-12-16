# 🎮 Pixel Realms

Literal es un juego hecho pura y exclusivamente por y para meme interno

## 🕹️ Cómo jugar

* **Moverse:** Flechas del teclado / `A` `D`
* **Saltar:**  Barra espaciadora

Al iniciar aparece el menu principal. Durante la partida, pulsa `Escape` o el boton de pausa para abrir el menu de pausa. Desde **Ajustes** puedes regular los volumenes general, de efectos y de musica, reasignar las teclas principales y activar o desactivar la pantalla completa del ejecutable. Los ajustes se guardan en este navegador. La ventana se abre en un tamano compacto y el juego ajusta su escala al espacio disponible sin deformarse. Cada moneda recogida suma 100 puntos al total.

Cada nivel tiene un limite de 300 segundos. Si se agota, pierdes una vida y el temporizador se reinicia; durante la pausa, el tiempo se detiene.

## 🎨 Textura de plataformas

La textura esta en `assets/platform-texture.png` y se repite para cubrir las plataformas. Puedes reemplazarla con un PNG exportado desde Luna Paint. Conserva una franja de cesped de 4 pixeles en la parte superior para que las plataformas pequenas se vean bien.

El sprite del jugador se carga desde `assets/Martincito.png` y debe conservar el tamano de 12 x 16 pixeles con fondo transparente.

Los enemigos del primer nivel usan `assets/JUDIO.png`, un sprite de 12 x 14 pixeles.

Las monedas usan la textura `assets/Moneda.png` con el numero de `assets/uno.png` superpuesto en el centro.

Al entrar en la zona secreta se usa `assets/Martincito ssj1.png` y se superpone el simbolo transparente de `assets/shalom-overlay.png` en el pecho. `assets/shalom.png` se conserva como original.

## 🎵 Audio propio

La musica del menu es `assets/audio/music/MAP-pixel-progression-1x.mp3`. El nivel 1 usa `assets/audio/music/Level-1-1.mp3`; esa pista se pausa al entrar en la zona secreta y continua al salir. Los efectos de `assets/audio/effects/` son: `Salto.mp3` al saltar, `coin.mp3` al recoger monedas, `F-vida.mp3` al perder una vida, `Kill.mp3` al eliminar enemigos, `Derrota.mp3` en game over y `Victoria.mp3` al completar el nivel.

Guarda las pistas de musica en `assets/audio/music/` y los efectos en `assets/audio/effects/`. Agrega los archivos a esas carpetas fuente; el empaquetado los copiara a `resources/assets/`.

## 📥 Descarga (Windows)

1. Ve a la sección de **[Releases](../../releases)** en este repositorio.
2. Descarga el archivo `PixelRealms-release.zip` de la última versión.
3. Extrae `PixelRealms-win_x64.exe`; los recursos del juego ya están incluidos en el ejecutable.
4. Haz doble clic en el ejecutable para empezar a jugar.


## 💻 Tecnologías usadas

* HTML5, CSS3 y JavaScript
* [Neutralinojs](https://js.org) (empaquetado de escritorio ligero)
