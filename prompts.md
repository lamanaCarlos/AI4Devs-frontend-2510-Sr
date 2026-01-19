# Prompts de la Conversación

## Prompt Inicial del Usuario

Eres un experto desarrollador front ender.
Analiza el proyecto y usa como referencia  @README.md  que tiene información del proyecto.
Reglas a aplicar:
- Utilizar exclusivamente **componentes funcionales** y **hooks**.
- Seguir el método **camelCase** para variables y funciones, y el método **PascalCase** para componentes.
- Preferir **const** en lugar de **let** para la declaración de variables.
- Escribir código **modular y reutilizable** con una clara separación de intereses.
-Aplique las clases de utilidad **Tailwind CSS** para un diseño responsive

Tu misión en este ejercicio es crear la interfaz "position", una página en la que poder visualizar y gestionar los diferentes candidatos de una posición específica.

Se ha decidido que la interfaz sea tipo kanban, mostrando los candidatos como tarjetas en diferentes columnas que representan las fases del proceso de contratación, y pudiendo actualizar la fase en la que se encuentra un candidato solo arrastrando su tarjeta.Aquí tienes un ejemplo de interfaz posible en la imagen proporcionada.

Algunos de los requerimientos del equipo de diseño que se pueden ver en el ejemplo son:

    Se debe mostrar el título de la posición en la parte superior, para dar contexto

    Añadir una flecha a la izquierda del título que permita volver al listado de posiciones

    Deben mostrarse tantas columnas como fases haya en el proceso

    La tarjeta de cada candidato/a debe situarse en la fase correspondiente, y debe mostrar su nombre completo y su puntuación media

    Si es posible, debe mostrarse adecuadamente en móvil (las fases en vertical ocupando todo el ancho)

Algunas observaciones:

    Asume que la página de posiciones la encuentras 

    Asume que existe la estructura global de la página, la cual incluye los elementos comunes como menú superior y footer. Lo que estás creando es el contenido interno de la página.

Para implementar la funcionalidad de la página cuentas con diversos endpoints API que ha preparado el equipo de backend:
GET /positions/:id/interviewFlow

Este endpoint devuelve información sobre el proceso de contratación para una determinada posición:

    positionName: Título de la posición

    interviewSteps: id y nombre de las diferentes fases de las que consta el proceso de contratación

GET /positions/:id/candidates

Este endpoint devuelve todos los candidatos en proceso para una determinada posición, es decir, todas las aplicaciones para un determinado positionID. Proporciona la siguiente información:

    name: Nombre completo del candidato

    current_interview_step: en qué fase del proceso está el candidato.

    score: La puntuación media del candidato

PUT /candidates/:id/stage

Este endpoint actualiza la etapa del candidato movido. Permite modificar la fase actual del proceso de entrevista en la que se encuentra un candidato específico, a través del parámetro "new_interview_step" y proporionando el interview_step_id correspondiente a la columna en la cual se encuentra ahora el candidato.

Crea un plan paso a paso antes de implementar ningun codigo.
Consultame las preguntas necesarias para aclarar tus dudas.
Crea un archivo prompts.md donde registraras todos los prompts usados en esta conversación.

## Respuestas del Usuario a las Preguntas

1. **Endpoint PUT**: Debe ser `/candidates/:id/stage` (confirmado por el usuario)
2. **Mapeo de fase**: Mapear el nombre al ID usando los datos de interviewFlow por si acaso el backend no lo devuelve
3. **Identificación del candidato**: El `:id` es candidateId y applicationId viene en la respuesta
4. **Librería drag and drop**: Usar `@dnd-kit/core`
5. **Puntuación visual**: Puntuación de 1 a 5 (dots verdes)
6. **Framework CSS**: Usar Bootstrap (no Tailwind CSS)
