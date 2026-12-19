// Change 24 — Language switcher: English (default),
// Spanish, Portuguese and Italian.
//
// How it works: every piece of interface text in
// index.html and about.html carries a data-i18n="key"
// attribute (or data-i18n-placeholder for the textarea).
// This file holds the four translations for each key,
// applies the chosen language to the page, and remembers
// the choice in localStorage ("cv-lang") so it survives
// a reload and carries across the home and About pages.
//
// What is NOT translated: the AI's output itself — the
// match analysis and the optimised CV stay in the
// language of your CV and the job description. Only the
// buttons, labels, hints and instructions change.
// The About page says this too (about.ai.note).

(function () {
  var SUPPORTED = ["en", "es", "pt", "it"];
  var DEFAULT_LANG = "en";
  var STORAGE_KEY = "cv-lang";

  var TRANSLATIONS = {
    en: {
      "nav.about": "About",
      "nav.back": "← Back to the app",
      "hero.title": "Your best CV<br>version starts here",
      "hero.subtitle1": "Upload your CV, paste the job description, and get a version tailored without hassle.",
      "hero.subtitle2": "Save time, improve chances, and apply with confidence.",
      "hero.extension": "Add the browser extension for more comfortable use",
      "upload.label": "1. Upload your CV",
      "upload.hint": "PDF or DOCX. This stays as your master CV — we only improve the wording.",
      "file.selected": "😊 File selected:",
      "job.label": "2. Paste the job description",
      "job.hint": "Copy the full description from the job advert.",
      "job.placeholder": "Paste the job description here…",
      "submit": "3. Optimise my CV",
      "guide.file": "😉 Please select a file 📁",
      "guide.job": "😁 Well done! Now paste the role description please 🗒️",
      "guide.go": "🤩 Now make it happen 🎉",
      "loading.text": "Working on your CV…",
      "loading.0": "Reading your CV…",
      "loading.1": "Matching it to the job…",
      "loading.2": "Polishing your CV…",
      "loading.3": "Almost there…",
      "analysis.title": "Match analysis",
      "analysis.hint": "Score, matching skills, missing keywords, and recommendations.",
      "atsscore.title": "Overall Match Score",
      "atsscore.note": "The line marks the 75% target — a good score to aim for.",
      "subscores.title": "Score breakdown",
      "subscores.skills": "Skills match",
      "subscores.experience": "Experience match",
      "subscores.education": "Education match",
      "subscores.format": "Format and readability",
      "subscores.all": "All four areas are at or above the 75% target.",
      "subscores.below": "Below the 75% target:",
      "result.title": "Your optimised CV",
      "ai.check": "AI can make mistakes — read the whole CV and check names, dates, employers and skills before you send it.",
      "ai.check.link": "Why? Read About →",
      "copy": "Copy",
      "download.txt": "Download as .txt",
      "download.pdf": "Download as PDF",
      "download.docx": "Download as .docx",
      "result.edit.hint": "Click the CV below to edit it — your changes are used for Copy and downloads.",
      "reset": "Reset",
      "cover.button": "Generate cover letter",
      "cover.title": "Your cover letter",
      "cover.hint": "Written from your optimised CV and the job description. Click it to edit — check it before you send it.",
      "status.cover.making": "Writing your cover letter…",
      "status.cover.done": "Your cover letter is ready below.",
      "status.cover.error": "Could not write the cover letter:",
      "status.reset": "Reset to the AI version.",
      "footer.text": "© 2026 CareerCopilot AI — We never invent experience, skills, or qualifications.",
      "footer.about": "About this app",
      "footer.suggest": "Suggest a feature",
      "footer.back": "Back to the app",
      "status.working": "Working… please wait.",
      "status.done": "Done — your match analysis and optimised CV are below.",
      "status.error": "Something went wrong:",
      "status.unreachable": "Could not reach the server. Is it still running?",
      "status.copied": "Copied to clipboard.",
      "status.pdf.making": "Making your PDF…",
      "status.pdf.done": "Done — your PDF is downloading.",
      "status.pdf.error": "Could not make the PDF:",
      "status.docx.making": "Making your DOCX…",
      "status.docx.done": "Done — your DOCX is downloading.",
      "status.docx.error": "Could not make the DOCX:",
      "about.title": "About this app",
      "about.subtitle": "What it does, how the AI works, and why you should always check its work before you send a CV.",
      "about.how": "How it works",
      "about.step1": "<strong>Upload your CV</strong> — a PDF or DOCX file. This is your master CV; the app reads the text from it and nothing else is added to it.",
      "about.step2": "<strong>Paste the job description</strong> — copy the full description from the job advert.",
      "about.step3": "<strong>Get your match analysis</strong> — an Overall Match Score, the skills that match, the keywords that are missing, and recommendations.",
      "about.step4": "<strong>Get your optimised CV</strong> — a rewritten version of your CV, tailored to that job, which you can edit on the page, copy, or download as .txt, PDF or .docx.",
      "about.ai": "How the AI works",
      "about.ai.p1": "Your CV text and the job description are sent to Google's Gemini AI, which compares them, works out the match score and missing keywords, and rewrites your CV in a clearer, more ATS-friendly way — stronger verbs, the job's keywords used naturally, and your experience described with the STAR approach (what you did, in what situation, and what came of it).",
      "about.ai.p2": "The AI is told, in plain terms, never to invent anything: no experience, skills, certificates, education, job titles, achievements or numbers that are not already in your CV. If something is missing from your CV, it should improve the wording, not make it up.",
      "about.ai.note": "Note: the optimised CV stays in the language of your CV and the job description — only the buttons and instructions on this page change language.",
      "about.warn": "AI can make mistakes — please check",
      "about.warn.p1": "The AI can still get things wrong. It can misread a date, move a job to the wrong company, change a job title, drop a section, or reword a bullet so it no longer means what you meant. The match score is an estimate, not a guarantee — a high score does not mean you will get an interview, and a low score does not mean you are not qualified.",
      "about.warn.intro": "So before you send a CV anywhere, read the whole optimised version carefully and check every line against your real CV. In particular, check:",
      "about.check1": "Your name, job title and contact details",
      "about.check2": "Every employer, job title and date — are they yours, in the right order?",
      "about.check3": "Every skill, certificate and qualification — did you really have it?",
      "about.check4": "Every number and achievement — is it true, and is it yours?",
      "about.check5": "Anything the AI added that was not in your original CV — if you cannot prove it, take it out",
      "about.warn.p2": "If you find a mistake, fix it in the text before you download the PDF — the app gives you the CV to copy, so you are always the last editor, not the AI.",
      "about.privacy": "Your CV and privacy",
      "about.privacy.p": "Your uploaded file is read only to get its text, and the temporary copy is deleted straight after. This version of the app does not save your CV, your job descriptions, or your results — when you close the page, they are gone. The CV text is sent to Google Gemini to do the optimisation, so do not upload a CV with information you would not want an AI service to see.",
      "about.suggest": "Suggest a feature",
      "about.suggest.p": "Got an idea for something this app should do next — interview questions, a different CV layout, job alerts? Tell us about it:",
      "about.suggest.link": "Suggest a feature on GitHub →",
      "about.suggest.hint": "It opens a new issue on the project's GitHub page, where you can describe your suggestion.",
      "about.format": "Why your CV looks like this",
      "about.format.p": "Your optimised CV is deliberately clean and straightforward — no fancy design. That is not a lack of imagination; it is what works. Most employers first run your CV through ATS software (an applicant tracking system) that reads it top to bottom looking for job titles, dates and keywords. A fancy layout with columns, tables or graphics can confuse that software and scramble your experience before a human ever sees it. So the format follows a few simple rules:",
      "about.format.b1": "One clean column with standard headings — PROFILE, EXPERIENCE, EDUCATION, CERTIFICATIONS, SKILLS, ADDITIONAL STRENGTHS — so both the software and the recruiter find everything where they expect it.",
      "about.format.b2": "No photo, no date of birth, no marital status. In Ireland employers do not expect them on a CV, and leaving them out keeps the focus on your experience and avoids bias in screening.",
      "about.format.b3": "Job titles and dates are easy to find, and each job is described in short plain bullets — recruiters often scan a CV in seconds.",
      "about.format.b4": "The wording uses the job advert's keywords naturally, but only for experience and skills you really have. Nothing is invented.",
      "about.sample": "Example CV",
      "about.sample.p": "This is an example of the format your optimised CV is downloaded in — clean and straightforward, so you can see exactly what an employer would receive.",
      "about.sample.download": "Download the example CV (PDF) →",
      "about.sample.hint": "Tap the image to open the full-size PDF."
    },
    es: {
      "nav.about": "Acerca de",
      "nav.back": "← Volver a la app",
      "hero.title": "Tu mejor versión<br>del CV empieza aquí",
      "hero.subtitle1": "Sube tu CV, pega la descripción del puesto y obtén una versión adaptada a ese puesto, sin inventar nada.",
      "hero.subtitle2": "Ahorra tiempo, mejora tus posibilidades y solicita el puesto con confianza.",
      "hero.extension": "Añade la extensión del navegador para usarla con más comodidad",
      "upload.label": "1. Sube tu CV",
      "upload.hint": "PDF o DOCX. Este seguirá siendo tu CV principal; solo mejoramos la redacción.",
      "file.selected": "😊 Archivo seleccionado:",
      "job.label": "2. Pega la descripción del puesto",
      "job.hint": "Copia la descripción completa del anuncio de empleo.",
      "job.placeholder": "Pega aquí la descripción del puesto…",
      "submit": "3. Optimiza mi CV",
      "guide.file": "😉 Selecciona un archivo 📁",
      "guide.job": "😁 ¡Bien hecho! Ahora pega la descripción del puesto 🗒️",
      "guide.go": "🤩 Ahora haz que suceda 🎉",
      "loading.text": "Estamos trabajando en tu CV…",
      "loading.0": "Leyendo tu CV…",
      "loading.1": "Comparándolo con el puesto…",
      "loading.2": "Perfeccionando tu CV…",
      "loading.3": "Ya casi está…",
      "analysis.title": "Análisis de compatibilidad",
      "analysis.hint": "Puntuación, habilidades coincidentes, palabras clave que faltan y recomendaciones.",
      "atsscore.title": "Puntuación general",
      "atsscore.note": "La línea marca el objetivo del 75 %: una buena puntuación a la que aspirar.",
      "subscores.title": "Desglose de la puntuación",
      "subscores.skills": "Coincidencia de habilidades",
      "subscores.experience": "Coincidencia de experiencia",
      "subscores.education": "Coincidencia de educación",
      "subscores.format": "Formato y legibilidad",
      "subscores.all": "Las cuatro áreas están en el objetivo del 75% o por encima.",
      "subscores.below": "Por debajo del objetivo del 75%:",
      "result.title": "Tu CV optimizado",
      "ai.check": "La IA puede cometer errores: lee todo el CV y revisa nombres, fechas, empresas y habilidades antes de enviarlo.",
      "ai.check.link": "¿Por qué? Lee Acerca de →",
      "copy": "Copiar",
      "download.txt": "Descargar como .txt",
      "download.pdf": "Descargar como PDF",
      "download.docx": "Descargar como .docx",
      "result.edit.hint": "Haz clic en el CV de abajo para editarlo: tus cambios se usarán al copiar y descargar.",
      "reset": "Restablecer",
      "cover.button": "Generar carta de presentación",
      "cover.title": "Tu carta de presentación",
      "cover.hint": "Escrita a partir de tu CV optimizado y la descripción del puesto. Haz clic para editarla: revísala antes de enviarla.",
      "status.cover.making": "Escribiendo tu carta de presentación…",
      "status.cover.done": "Tu carta de presentación está lista abajo.",
      "status.cover.error": "No se pudo escribir la carta de presentación:",
      "status.reset": "Vuelta a la versión de la IA.",
      "footer.text": "© 2026 CareerCopilot AI — Nunca inventamos experiencia, habilidades ni cualificaciones.",
      "footer.about": "Acerca de esta app",
      "footer.suggest": "Sugerir una función",
      "footer.back": "Volver a la app",
      "status.working": "Trabajando… espera, por favor.",
      "status.done": "Listo: el análisis y tu CV optimizado están abajo.",
      "status.error": "Algo salió mal:",
      "status.unreachable": "No se pudo contactar con el servidor. ¿Sigue en marcha?",
      "status.copied": "Copiado al portapapeles.",
      "status.pdf.making": "Creando tu PDF…",
      "status.pdf.done": "Listo: tu PDF se está descargando.",
      "status.pdf.error": "No se pudo crear el PDF:",
      "status.docx.making": "Creando tu DOCX…",
      "status.docx.done": "Listo: tu DOCX se está descargando.",
      "status.docx.error": "No se pudo crear el DOCX:",
      "about.title": "Acerca de esta app",
      "about.subtitle": "Qué hace, cómo funciona la IA y por qué siempre debes revisar su trabajo antes de enviar un CV.",
      "about.how": "Cómo funciona",
      "about.step1": "<strong>Sube tu CV</strong>: un archivo PDF o DOCX. Este es tu CV principal; la app lee el texto y no añade nada más.",
      "about.step2": "<strong>Pega la descripción del puesto</strong>: copia la descripción completa del anuncio de empleo.",
      "about.step3": "<strong>Obtén tu análisis de compatibilidad</strong>: una puntuación general, las habilidades coincidentes, las palabras clave que faltan y recomendaciones.",
      "about.step4": "<strong>Obtén tu CV optimizado</strong>: una versión reescrita de tu CV, adaptada a ese puesto, que puedes editar en la página, copiar o descargar como .txt, PDF o .docx.",
      "about.ai": "Cómo funciona la IA",
      "about.ai.p1": "El texto de tu CV y la descripción del puesto se envían a Gemini, la IA de Google, que los compara, calcula la puntuación y las palabras clave que faltan, y reescribe tu CV de forma más clara y más compatible con los sistemas ATS: verbos más fuertes, las palabras clave del puesto usadas con naturalidad y tu experiencia descrita con el método STAR (qué hiciste, en qué situación y qué resultó).",
      "about.ai.p2": "A la IA se le dice, en términos claros, que nunca invente nada: ni experiencia, ni habilidades, ni certificados, ni educación, ni puestos, ni logros ni cifras que no estén ya en tu CV. Si algo falta en tu CV, debe mejorar la redacción, no inventarlo.",
      "about.ai.note": "Nota: el CV optimizado se mantiene en el idioma de tu CV y de la descripción del puesto; solo cambian de idioma los botones y las instrucciones de esta página.",
      "about.warn": "La IA puede cometer errores: revísalo, por favor",
      "about.warn.p1": "La IA puede seguir equivocándose. Puede leer mal una fecha, asignar un trabajo a la empresa equivocada, cambiar un puesto, eliminar una sección o reformular un punto de forma que ya no signifique lo que querías decir. La puntuación es una estimación, no una garantía: una puntuación alta no significa que conseguirás una entrevista, y una baja no significa que no estés cualificado.",
      "about.warn.intro": "Así que antes de enviar un CV a ningún sitio, lee toda la versión optimizada con atención y comprueba cada línea con tu CV real. En particular, revisa:",
      "about.check1": "Tu nombre, tu puesto y tus datos de contacto",
      "about.check2": "Cada empresa, puesto y fecha: ¿son los tuyos, en el orden correcto?",
      "about.check3": "Cada habilidad, certificado y cualificación: ¿realmente la tenías?",
      "about.check4": "Cada cifra y cada logro: ¿es verdad y es tuyo?",
      "about.check5": "Cualquier cosa que la IA haya añadido y no estuviera en tu CV original: si no puedes demostrarlo, quítalo",
      "about.warn.p2": "Si encuentras un error, corrígelo en el texto antes de descargar el PDF: la app te entrega el CV para copiarlo, así que el último editor eres siempre tú, no la IA.",
      "about.privacy": "Tu CV y tu privacidad",
      "about.privacy.p": "Tu archivo subido solo se lee para obtener su texto, y la copia temporal se elimina justo después. Esta versión de la app no guarda tu CV, tus descripciones de puesto ni tus resultados: cuando cierras la página, desaparecen. El texto del CV se envía a Google Gemini para hacer la optimización, así que no subas un CV con información que no quieras que vea un servicio de IA.",
      "about.suggest": "Sugerir una función",
      "about.suggest.p": "¿Tienes una idea de algo que esta app debería hacer a continuación: preguntas de entrevista, otro formato de CV, alertas de empleo? Cuéntanoslo:",
      "about.suggest.link": "Sugerir una función en GitHub →",
      "about.suggest.hint": "Se abre un nuevo issue en la página de GitHub del proyecto, donde puedes describir tu sugerencia.",
      "about.format": "Por qué tu CV se ve así",
      "about.format.p": "Tu CV optimizado es deliberadamente limpio y directo, sin un diseño llamativo. No es falta de imaginación: es lo que funciona. La mayoría de las empresas primero pasan tu CV por un software ATS (un sistema de seguimiento de candidatos) que lo lee de arriba abajo buscando puestos, fechas y palabras clave. Un diseño llamativo con columnas, tablas o gráficos puede confundir a ese software y desordenar tu experiencia antes de que una persona lo vea. Por eso el formato sigue unas reglas sencillas:",
      "about.format.b1": "Una sola columna limpia con encabezados estándar —PROFILE, EXPERIENCE, EDUCATION, CERTIFICATIONS, SKILLS, ADDITIONAL STRENGTHS— para que tanto el software como la persona que selecciona encuentren todo donde lo esperan.",
      "about.format.b2": "Sin foto, sin fecha de nacimiento, sin estado civil. En Irlanda las empresas no los esperan en un CV, y omitirlos mantiene el foco en tu experiencia y evita sesgos en la selección.",
      "about.format.b3": "Los puestos y las fechas se encuentran fácilmente, y cada trabajo se describe en viñetas cortas y claras: quien selecciona suele revisar un CV en segundos.",
      "about.format.b4": "El texto usa las palabras clave del anuncio de forma natural, pero solo para la experiencia y las habilidades que realmente tienes. No se inventa nada.",
      "about.sample": "CV de ejemplo",
      "about.sample.p": "Este es un ejemplo del formato en el que se descarga tu CV optimizado: limpio y directo, para que veas exactamente lo que recibiría una empresa.",
      "about.sample.download": "Descargar el CV de ejemplo (PDF) →",
      "about.sample.hint": "Toca la imagen para abrir el PDF a tamaño completo."
    },
    pt: {
      "nav.about": "Sobre",
      "nav.back": "← Voltar à app",
      "hero.title": "A sua melhor versão<br>do CV começa aqui",
      "hero.subtitle1": "Envie o seu CV, cole a descrição da vaga e obtenha uma versão adaptada a essa vaga, sem inventar nada.",
      "hero.subtitle2": "Poupe tempo, aumente as suas hipóteses e candidate-se com confiança.",
      "hero.extension": "Adicione a extensão do navegador para uma utilização mais confortável",
      "upload.label": "1. Envie o seu CV",
      "upload.hint": "PDF ou DOCX. Este continua a ser o seu CV principal — só melhoramos o texto.",
      "file.selected": "😊 Ficheiro selecionado:",
      "job.label": "2. Cole a descrição da vaga",
      "job.hint": "Copie a descrição completa do anúncio da vaga.",
      "job.placeholder": "Cole aqui a descrição da vaga…",
      "submit": "3. Otimize o meu CV",
      "guide.file": "😉 Selecione um ficheiro 📁",
      "guide.job": "😁 Muito bem! Agora cole a descrição da função 🗒️",
      "guide.go": "🤩 Agora faça acontecer 🎉",
      "loading.text": "A trabalhar no seu CV…",
      "loading.0": "A ler o seu CV…",
      "loading.1": "A compará-lo com a vaga…",
      "loading.2": "A aperfeiçoar o seu CV…",
      "loading.3": "Quase pronto…",
      "analysis.title": "Análise de compatibilidade",
      "analysis.hint": "Pontuação, competências correspondentes, palavras-chave em falta e recomendações.",
      "atsscore.title": "Pontuação geral",
      "atsscore.note": "A linha marca o objetivo de 75% — uma boa pontuação a alcançar.",
      "subscores.title": "Detalhe da pontuação",
      "subscores.skills": "Correspondência de competências",
      "subscores.experience": "Correspondência de experiência",
      "subscores.education": "Correspondência de educação",
      "subscores.format": "Formato e legibilidade",
      "subscores.all": "As quatro áreas estão no objetivo de 75% ou acima.",
      "subscores.below": "Abaixo do objetivo de 75%:",
      "result.title": "O seu CV otimizado",
      "ai.check": "A IA pode cometer erros — leia todo o CV e verifique nomes, datas, empresas e competências antes de enviar.",
      "ai.check.link": "Porquê? Leia Sobre →",
      "copy": "Copiar",
      "download.txt": "Descarregar como .txt",
      "download.pdf": "Descarregar como PDF",
      "download.docx": "Descarregar como .docx",
      "result.edit.hint": "Clique no CV abaixo para editá-lo — as suas alterações serão usadas ao copiar e descarregar.",
      "reset": "Repor",
      "cover.button": "Gerar carta de apresentação",
      "cover.title": "A sua carta de apresentação",
      "cover.hint": "Escrita a partir do seu CV otimizado e da descrição da vaga. Clique para editar — verifique antes de enviar.",
      "status.cover.making": "A escrever a sua carta de apresentação…",
      "status.cover.done": "A sua carta de apresentação está pronta abaixo.",
      "status.cover.error": "Não foi possível escrever a carta de apresentação:",
      "status.reset": "Reposto para a versão da IA.",
      "footer.text": "© 2026 CareerCopilot AI — Nunca inventamos experiência, competências ou qualificações.",
      "footer.about": "Sobre esta app",
      "footer.suggest": "Sugerir uma funcionalidade",
      "footer.back": "Voltar à app",
      "status.working": "A trabalhar… aguarde, por favor.",
      "status.done": "Pronto — a análise e o seu CV otimizado estão abaixo.",
      "status.error": "Algo correu mal:",
      "status.unreachable": "Não foi possível contactar o servidor. Ele ainda está a funcionar?",
      "status.copied": "Copiado para a área de transferência.",
      "status.pdf.making": "A criar o seu PDF…",
      "status.pdf.done": "Pronto — o seu PDF está a ser baixado.",
      "status.pdf.error": "Não foi possível criar o PDF:",
      "status.docx.making": "A criar o seu DOCX…",
      "status.docx.done": "Pronto — o seu DOCX está a ser baixado.",
      "status.docx.error": "Não foi possível criar o DOCX:",
      "about.title": "Sobre esta app",
      "about.subtitle": "O que faz, como funciona a IA e por que deve sempre rever o trabalho dela antes de enviar um CV.",
      "about.how": "Como funciona",
      "about.step1": "<strong>Envie o seu CV</strong> — um ficheiro PDF ou DOCX. Este é o seu CV principal; a app lê o texto dele e nada mais é acrescentado.",
      "about.step2": "<strong>Cole a descrição da vaga</strong> — copie a descrição completa do anúncio.",
      "about.step3": "<strong>Obtenha a sua análise de compatibilidade</strong> — uma pontuação geral, as competências correspondentes, as palavras-chave em falta e recomendações.",
      "about.step4": "<strong>Obtenha o seu CV otimizado</strong> — uma versão reescrita do seu CV, adaptada a essa vaga, que pode editar na página, copiar ou descarregar como .txt, PDF ou .docx.",
      "about.ai": "Como funciona a IA",
      "about.ai.p1": "O texto do seu CV e a descrição da vaga são enviados para a Gemini, a IA da Google, que os compara, calcula a pontuação e as palavras-chave em falta, e reescreve o seu CV de forma mais clara e mais compatível com os sistemas ATS: verbos mais fortes, as palavras-chave da vaga usadas com naturalidade e a sua experiência descrita com o método STAR (o que fez, em que situação e qual foi o resultado).",
      "about.ai.p2": "À IA é dito, em termos claros, que nunca deve inventar nada: nem experiência, nem competências, nem certificados, nem educação, nem cargos, nem conquistas nem números que não estejam já no seu CV. Se algo falta no seu CV, ela deve melhorar o texto, não inventá-lo.",
      "about.ai.note": "Nota: o CV otimizado mantém-se no idioma do seu CV e da descrição da vaga — só os botões e as instruções desta página mudam de idioma.",
      "about.warn": "A IA pode cometer erros — por favor, verifique",
      "about.warn.p1": "A IA ainda pode errar. Pode ler mal uma data, atribuir um emprego à empresa errada, mudar um cargo, eliminar uma secção ou reformular um ponto de forma a já não significar o que queria dizer. A pontuação é uma estimativa, não uma garantia: uma pontuação alta não significa que vai conseguir uma entrevista, e uma baixa não significa que não seja qualificado.",
      "about.warn.intro": "Por isso, antes de enviar um CV para qualquer lugar, leia toda a versão otimizada com atenção e verifique cada linha com o seu CV real. Em particular, verifique:",
      "about.check1": "O seu nome, cargo e dados de contacto",
      "about.check2": "Cada empresa, cargo e data — são os seus, pela ordem certa?",
      "about.check3": "Cada competência, certificado e qualificação — tinha-os mesmo?",
      "about.check4": "Cada número e conquista — é verdade, e é seu?",
      "about.check5": "Qualquer coisa que a IA tenha acrescentado e não estava no seu CV original — se não consegue prová-lo, retire-o",
      "about.warn.p2": "Se encontrar um erro, corrija-o no texto antes de baixar o PDF — a app entrega-lhe o CV para copiar, por isso o último editor é sempre você, não a IA.",
      "about.privacy": "O seu CV e a privacidade",
      "about.privacy.p": "O seu ficheiro enviado só é lido para obter o texto, e a cópia temporária é eliminada logo a seguir. Esta versão da app não guarda o seu CV, as suas descrições de vagas nem os seus resultados — quando fecha a página, eles desaparecem. O texto do CV é enviado para a Google Gemini para fazer a otimização, por isso não envie um CV com informações que não queira que um serviço de IA veja.",
      "about.suggest": "Sugerir uma funcionalidade",
      "about.suggest.p": "Tem uma ideia para algo que esta app deveria fazer a seguir — perguntas de entrevista, outro formato de CV, alertas de emprego? Conte-nos:",
      "about.suggest.link": "Sugerir uma funcionalidade no GitHub →",
      "about.suggest.hint": "Abre um novo issue na página do GitHub do projeto, onde pode descrever a sua sugestão.",
      "about.format": "Porque é que o seu CV tem este aspeto",
      "about.format.p": "O seu CV otimizado é deliberadamente limpo e direto, sem um design chamativo. Não é falta de imaginação: é o que funciona. A maioria das empresas passa primeiro o seu CV por um software ATS (um sistema de rastreio de candidatos) que o lê de cima para baixo à procura de cargos, datas e palavras-chave. Um design chamativo com colunas, tabelas ou gráficos pode confundir esse software e baralhar a sua experiência antes de uma pessoa o ver. Por isso, o formato segue algumas regras simples:",
      "about.format.b1": "Uma única coluna limpa com títulos padrão — PROFILE, EXPERIENCE, EDUCATION, CERTIFICATIONS, SKILLS, ADDITIONAL STRENGTHS — para que tanto o software como o recrutador encontrem tudo onde esperam.",
      "about.format.b2": "Sem fotografia, sem data de nascimento, sem estado civil. Na Irlanda, as empresas não os esperam num CV, e omiti-los mantém o foco na sua experiência e evita preconceitos na seleção.",
      "about.format.b3": "Os cargos e as datas encontram-se facilmente, e cada trabalho é descrito em tópicos curtos e claros — os recrutadores costumam analisar um CV em segundos.",
      "about.format.b4": "O texto usa as palavras-chave do anúncio de forma natural, mas apenas para a experiência e as competências que realmente tem. Nada é inventado.",
      "about.sample": "CV de exemplo",
      "about.sample.p": "Este é um exemplo do formato em que o seu CV otimizado é descarregado — limpo e direto, para ver exatamente o que uma empresa receberia.",
      "about.sample.download": "Descarregar o CV de exemplo (PDF) →",
      "about.sample.hint": "Toque na imagem para abrir o PDF em tamanho completo."
    },
    it: {
      "nav.about": "Info",
      "nav.back": "← Torna all'app",
      "hero.title": "La tua migliore versione<br>del CV inizia qui",
      "hero.subtitle1": "Carica il tuo CV, incolla la descrizione del lavoro e ottieni una versione su misura per quel ruolo, senza inventare nulla.",
      "hero.subtitle2": "Risparmia tempo, aumenta le tue possibilità e candidati con fiducia.",
      "hero.extension": "Aggiungi l'estensione del browser per un uso più comodo",
      "upload.label": "1. Carica il tuo CV",
      "upload.hint": "PDF o DOCX. Questo resta il tuo CV principale: miglioriamo solo il testo.",
      "file.selected": "😊 File selezionato:",
      "job.label": "2. Incolla la descrizione del lavoro",
      "job.hint": "Copia la descrizione completa dell'annuncio di lavoro.",
      "job.placeholder": "Incolla qui la descrizione del lavoro…",
      "submit": "3. Ottimizza il mio CV",
      "guide.file": "😉 Seleziona un file 📁",
      "guide.job": "😁 Ben fatto! Ora incolla la descrizione del ruolo 🗒️",
      "guide.go": "🤩 Ora fallo accadere 🎉",
      "loading.text": "Stiamo lavorando al tuo CV…",
      "loading.0": "Sto leggendo il tuo CV…",
      "loading.1": "Lo sto confrontando con il lavoro…",
      "loading.2": "Sto perfezionando il tuo CV…",
      "loading.3": "Quasi fatto…",
      "analysis.title": "Analisi di compatibilità",
      "analysis.hint": "Punteggio, competenze corrispondenti, parole chiave mancanti e consigli.",
      "atsscore.title": "Punteggio complessivo",
      "atsscore.note": "La linea segna l'obiettivo del 75%: un buon punteggio a cui puntare.",
      "subscores.title": "Dettaglio del punteggio",
      "subscores.skills": "Corrispondenza delle competenze",
      "subscores.experience": "Corrispondenza dell'esperienza",
      "subscores.education": "Corrispondenza dell'istruzione",
      "subscores.format": "Formato e leggibilità",
      "subscores.all": "Tutte e quattro le aree raggiungono o superano l'obiettivo del 75%.",
      "subscores.below": "Sotto l'obiettivo del 75%:",
      "result.title": "Il tuo CV ottimizzato",
      "ai.check": "L'IA può commettere errori: leggi l'intero CV e controlla nomi, date, aziende e competenze prima di inviarlo.",
      "ai.check.link": "Perché? Leggi Info →",
      "copy": "Copia",
      "download.txt": "Scarica come .txt",
      "download.pdf": "Scarica come PDF",
      "download.docx": "Scarica come .docx",
      "result.edit.hint": "Clicca sul CV qui sotto per modificarlo: le tue modifiche saranno usate per la copia e il download.",
      "reset": "Ripristina",
      "cover.button": "Genera lettera di presentazione",
      "cover.title": "La tua lettera di presentazione",
      "cover.hint": "Scritta a partire dal tuo CV ottimizzato e dalla descrizione del lavoro. Clicca per modificarla: controllala prima di inviarla.",
      "status.cover.making": "Sto scrivendo la tua lettera di presentazione…",
      "status.cover.done": "La tua lettera di presentazione è pronta qui sotto.",
      "status.cover.error": "Impossibile scrivere la lettera di presentazione:",
      "status.reset": "Ripristinata la versione dell'IA.",
      "footer.text": "© 2026 CareerCopilot AI — Non inventiamo mai esperienza, competenze o qualifiche.",
      "footer.about": "Informazioni su questa app",
      "footer.suggest": "Suggerisci una funzione",
      "footer.back": "Torna all'app",
      "status.working": "Sto lavorando… attendi per favore.",
      "status.done": "Fatto: l'analisi e il tuo CV ottimizzato sono qui sotto.",
      "status.error": "Qualcosa è andato storto:",
      "status.unreachable": "Impossibile raggiungere il server. È ancora in esecuzione?",
      "status.copied": "Copiato negli appunti.",
      "status.pdf.making": "Sto creando il tuo PDF…",
      "status.pdf.done": "Fatto: il PDF è in download.",
      "status.pdf.error": "Impossibile creare il PDF:",
      "status.docx.making": "Sto creando il tuo DOCX…",
      "status.docx.done": "Fatto: il tuo DOCX è in download.",
      "status.docx.error": "Impossibile creare il DOCX:",
      "about.title": "Informazioni su questa app",
      "about.subtitle": "Cosa fa, come funziona l'IA e perché dovresti sempre controllare il suo lavoro prima di inviare un CV.",
      "about.how": "Come funziona",
      "about.step1": "<strong>Carica il tuo CV</strong>: un file PDF o DOCX. Questo è il tuo CV principale; l'app ne legge il testo e non aggiunge altro.",
      "about.step2": "<strong>Incolla la descrizione del lavoro</strong>: copia la descrizione completa dell'annuncio.",
      "about.step3": "<strong>Ottieni la tua analisi di compatibilità</strong>: un punteggio complessivo, le competenze corrispondenti, le parole chiave mancanti e i consigli.",
      "about.step4": "<strong>Ottieni il tuo CV ottimizzato</strong>: una versione riscritta del tuo CV, su misura per quel lavoro, che puoi modificare nella pagina, copiare o scaricare come .txt, PDF o .docx.",
      "about.ai": "Come funziona l'IA",
      "about.ai.p1": "Il testo del tuo CV e la descrizione del lavoro vengono inviati a Gemini, l'IA di Google, che li confronta, calcola il punteggio e le parole chiave mancanti, e riscrive il tuo CV in modo più chiaro e più compatibile con i sistemi ATS: verbi più forti, le parole chiave del lavoro usate con naturalezza e la tua esperienza descritta con il metodo STAR (cosa hai fatto, in quale situazione e con quale risultato).",
      "about.ai.p2": "All'IA viene detto, in termini chiari, di non inventare mai nulla: né esperienza, né competenze, né certificati, né istruzione, né ruoli, né risultati né numeri che non siano già nel tuo CV. Se qualcosa manca nel tuo CV, deve migliorare il testo, non inventarlo.",
      "about.ai.note": "Nota: il CV ottimizzato resta nella lingua del tuo CV e della descrizione del lavoro: cambiano lingua solo i pulsanti e le istruzioni di questa pagina.",
      "about.warn": "L'IA può commettere errori: controlla, per favore",
      "about.warn.p1": "L'IA può comunque sbagliare. Può leggere male una data, assegnare un lavoro all'azienda sbagliata, cambiare un ruolo, eliminare una sezione o riformulare un punto in modo che non significhi più quello che intendevi. Il punteggio è una stima, non una garanzia: un punteggio alto non significa che otterrai un colloquio, e uno basso non significa che tu non sia qualificato.",
      "about.warn.intro": "Quindi, prima di inviare un CV ovunque, leggi attentamente l'intera versione ottimizzata e controlla ogni riga con il tuo CV reale. In particolare, controlla:",
      "about.check1": "Il tuo nome, il tuo ruolo e i tuoi dati di contatto",
      "about.check2": "Ogni azienda, ruolo e data: sono i tuoi, nell'ordine giusto?",
      "about.check3": "Ogni competenza, certificato e qualifica: li avevi davvero?",
      "about.check4": "Ogni numero e risultato: è vero, ed è tuo?",
      "about.check5": "Qualsiasi cosa che l'IA abbia aggiunto e che non era nel tuo CV originale: se non puoi dimostrarla, toglila",
      "about.warn.p2": "Se trovi un errore, correggilo nel testo prima di scaricare il PDF: l'app ti consegna il CV da copiare, quindi l'ultimo revisore sei sempre tu, non l'IA.",
      "about.privacy": "Il tuo CV e la privacy",
      "about.privacy.p": "Il file caricato viene letto solo per ottenerne il testo e la copia temporanea viene eliminata subito dopo. Questa versione dell'app non salva il tuo CV, le descrizioni di lavoro né i risultati: quando chiudi la pagina, spariscono. Il testo del CV viene inviato a Google Gemini per l'ottimizzazione, quindi non caricare un CV con informazioni che non vuoi che un servizio di IA veda.",
      "about.suggest": "Suggerisci una funzione",
      "about.suggest.p": "Hai un'idea per qualcosa che questa app dovrebbe fare dopo: domande per il colloquio, un altro formato di CV, avvisi di lavoro? Raccontacela:",
      "about.suggest.link": "Suggerisci una funzione su GitHub →",
      "about.suggest.hint": "Si apre un nuovo issue nella pagina GitHub del progetto, dove puoi descrivere il tuo suggerimento.",
      "about.format": "Perché il tuo CV ha questo aspetto",
      "about.format.p": "Il tuo CV ottimizzato è volutamente pulito e diretto, senza un design appariscente. Non è mancanza di immaginazione: è ciò che funziona. La maggior parte delle aziende fa prima passare il tuo CV in un software ATS (un sistema di tracciamento dei candidati) che lo legge dall'alto in basso cercando ruoli, date e parole chiave. Un design appariscente con colonne, tabelle o grafici può confondere quel software e mescolare la tua esperienza prima che una persona lo veda. Per questo il formato segue alcune regole semplici:",
      "about.format.b1": "Una sola colonna pulita con titoli standard — PROFILE, EXPERIENCE, EDUCATION, CERTIFICATIONS, SKILLS, ADDITIONAL STRENGTHS — così sia il software sia chi seleziona trovano tutto dove se lo aspettano.",
      "about.format.b2": "Nessuna foto, nessuna data di nascita, nessuno stato civile. In Irlanda le aziende non se li aspettano in un CV, e ometterli mantiene il focus sulla tua esperienza ed evita pregiudizi nella selezione.",
      "about.format.b3": "Ruoli e date si trovano facilmente, e ogni lavoro è descritto in punti elenco brevi e chiari: chi seleziona spesso scorre un CV in pochi secondi.",
      "about.format.b4": "Il testo usa le parole chiave dell'annuncio in modo naturale, ma solo per l'esperienza e le competenze che hai davvero. Non viene inventato nulla.",
      "about.sample": "CV di esempio",
      "about.sample.p": "Questo è un esempio del formato in cui viene scaricato il tuo CV ottimizzato: pulito e diretto, così puoi vedere esattamente cosa riceverebbe un'azienda.",
      "about.sample.download": "Scarica il CV di esempio (PDF) →",
      "about.sample.hint": "Tocca l'immagine per aprire il PDF a dimensione intera."
    }
  };

  var currentLang = DEFAULT_LANG;

  function getStoredLang() {
    try {
      var saved = window.localStorage.getItem(STORAGE_KEY);
      if (SUPPORTED.indexOf(saved) !== -1) return saved;
    } catch (error) {
      // No storage (private mode, etc.) — just use English.
    }
    return DEFAULT_LANG;
  }

  function t(key) {
    var lang = TRANSLATIONS[currentLang] || TRANSLATIONS.en;
    if (lang[key] !== undefined) return lang[key];
    if (TRANSLATIONS.en[key] !== undefined) return TRANSLATIONS.en[key];
    return key;
  }

  function applyLang(lang) {
    if (SUPPORTED.indexOf(lang) === -1) lang = DEFAULT_LANG;
    currentLang = lang;
    document.documentElement.lang = lang;
    // Static text: data-i18n="key" sets text, data-i18n-html
    // sets HTML (only the hero title and About steps need
    // markup — <br> and <strong> — and both come from this
    // file, never from user input).
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      el.textContent = t(el.getAttribute("data-i18n"));
    });
    document.querySelectorAll("[data-i18n-html]").forEach(function (el) {
      el.innerHTML = t(el.getAttribute("data-i18n-html"));
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
      el.setAttribute("placeholder", t(el.getAttribute("data-i18n-placeholder")));
    });
    // The file-selected line is "😊 File selected: <name>" —
    // only the label part translates; the file name stays.
    var fileLabel = document.getElementById("file-selected-label");
    if (fileLabel) fileLabel.textContent = t("file.selected");
    // Mark the active language button.
    document.querySelectorAll(".lang-btn").forEach(function (btn) {
      var active = btn.getAttribute("data-lang") === lang;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch (error) {
      // Ignore — the page still works, it just will not remember.
    }
  }

  function init() {
    currentLang = getStoredLang();
    applyLang(currentLang);
    document.querySelectorAll(".lang-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyLang(btn.getAttribute("data-lang"));
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  // script.js uses this for status lines, the waiting
  // messages and the file-selected label.
  window.CV_I18N = {
    t: t,
    applyLang: applyLang,
    getLang: function () { return currentLang; },
    loadingMessages: function () {
      return [t("loading.0"), t("loading.1"), t("loading.2"), t("loading.3")];
    }
  };
})();
