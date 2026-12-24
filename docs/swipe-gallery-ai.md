# Swipe Gallery AI en Google Play

La referencia para Android es la rama [main de Swipe Gallery AI](https://github.com/aiKristian/swipe-gallery-ai/tree/main). Esta lista coordina la web y la publicación. La [guía de uso local](../swipe-gallery-ai/index.html) está dirigida a quienes usan la app.

## Contacto y primera publicación

- [x] Confirmar el envío y la recepción de `soporte@aikristian.com`. Usar `privacidad@aikristian.com` para solicitudes sobre datos y `contacto@aikristian.com` para el portafolio.
- [ ] Publicar la [página de la app](https://aikristian.com/swipe-gallery-ai/) y la [política](https://aikristian.com/swipe-gallery-ai/privacidad/) por HTTPS. Antes, conciliar la [política del repo Android](https://github.com/aiKristian/swipe-gallery-ai/blob/main/docs/privacy/index.html) y la de Ajustes con la web. Revisar responsable, diagnósticos de ML Kit y respaldo. Probar ambas URL sin iniciar sesión y registrarlas en Play Console junto con `soporte@aikristian.com`.
- [ ] Confirmar la cuenta de Play Console y crear la ficha de `com.aikristian.swipegalleryai`.
- [ ] Preparar la clave de subida y Play App Signing según la [guía de firma](https://github.com/aiKristian/swipe-gallery-ai/blob/main/docs/versioning.md). Mantener el keystore, sus contraseñas y las propiedades de firma fuera de Git.
- [ ] En el repo Android, verificar que el código de versión esté disponible, ejecutar `./gradlew :app:bundleRelease` con JDK 21 y comprobar la firma de `app/build/outputs/bundle/release/app-release.aab`. Subir el paquete a prueba interna.

## Antes de enviar a revisión
- [ ] Revisar el manifiesto combinado y los SDK del AAB firmado. Completar Seguridad de los datos según la versión distribuida. El procesamiento local de fotos por sí solo no determina la declaración de diagnósticos e identificadores.
- [ ] Si se conserva READ_MEDIA_IMAGES, justificar el acceso amplio con una demostración del flujo Álbumes y explicar qué función central no cubre el selector. Si el selector basta, retirar el permiso y actualizar la política.
- [ ] Completar clasificación, público objetivo, anuncios y acceso a la app. Revisar los requisitos de pruebas de la cuenta. Cargar el AAB firmado, el ícono, el gráfico de funciones y capturas reales.
- [ ] Instalar desde la prueba interna. Recorrer el tutorial, negar el permiso de Álbumes, elegir fotos con el selector y probar los gestos. Verificar Deshacer, editar la cola y cancelar la confirmación del sistema con fotos de prueba. Abrir la política desde Ajustes.
- [ ] Cuando la ficha sea pública, agregar su enlace a la página de la app.

## Mantener la guía web

La guía refleja los [gestos iniciales](https://github.com/aiKristian/swipe-gallery-ai/blob/main/app/src/main/java/com/aikristian/swipegalleryai/data/local/GestureMappingStore.kt), el [límite de selección](https://github.com/aiKristian/swipe-gallery-ai/blob/main/app/src/main/java/com/aikristian/swipegalleryai/core/media/GalleryPickerConfig.kt) y los [textos en español](https://github.com/aiKristian/swipe-gallery-ai/blob/main/app/src/main/res/values/strings.xml) de la versión 0.9.0. Al cambiar la interfaz, actualizar las capturas 01 a 06 (1080 × 1920 px) de [store/screenshots](https://github.com/aiKristian/swipe-gallery-ai/tree/main/store/screenshots) en `images/swipe-gallery-ai/`, revisar sus textos alternativos y ejecutar `npm run check`.

## Referencias

- [Ficha y descripciones](https://github.com/aiKristian/swipe-gallery-ai/blob/main/docs/play-store-listing.md)
- [Proceso de publicación de Android](https://github.com/aiKristian/swipe-gallery-ai/blob/main/docs/play-publish.md)
- [Ícono, gráfico y capturas](https://github.com/aiKristian/swipe-gallery-ai/tree/main/store)
- [Datos de usuario](https://support.google.com/googleplay/android-developer/answer/10144311)
- [Permisos de fotos y videos](https://support.google.com/googleplay/android-developer/answer/16935362)
- [Datos técnicos de ML Kit](https://developers.google.com/ml-kit/android-data-disclosure)
