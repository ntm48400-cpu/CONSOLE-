
const editor = document.getElementById("codeEditor");
const output = document.getElementById("consoleOutput");
const lineNumbers = document.getElementById("lineNumbers");

const previewPanel = document.getElementById("previewPanel");
const previewFrame = document.getElementById("previewFrame");
const learningPanel = document.getElementById("learningPanel");

let currentLanguage = "javascript";
let completedLessons = JSON.parse(
  localStorage.getItem("ca_progress") || "[]"
);

const languages = {
  javascript: {
    name: "JavaScript",
    file: "main.js",
    icon: "JS",
    starter: `// BIENVENUE DANS CODE ACADEMY

console.log("Hello World !");

let pseudo = "Developer";
let niveau = 1;

console.log("Utilisateur : " + pseudo);
console.log("Niveau : " + niveau);

// Ton premier calcul
let resultat = 10 + 20;

console.log("Résultat : " + resultat);`
  },

  html: {
    name: "HTML",
    file: "index.html",
    icon: "HTML",
    starter: `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>Mon premier site</title>
</head>
<body>

  <h1>Bienvenue !</h1>
  <p>Je construis mon premier site.</p>

  <button onclick="alert('Bravo !')">
    Clique ici
  </button>

</body>
</html>`
  },

  css: {
    name: "CSS",
    file: "style.css",
    icon: "CSS",
    starter: `/* Mon premier design */

body {
  background: #101722;
  color: white;
  font-family: Arial;
  text-align: center;
}

h1 {
  color: #379bff;
  font-size: 35px;
}

button {
  background: #379bff;
  color: white;
  border: none;
  padding: 12px 20px;
  border-radius: 8px;
}`
  },

  python: {
    name: "Python",
    file: "main.py",
    icon: "PY",
    starter: `# BIENVENUE DANS PYTHON

pseudo = "Developer"
niveau = 1

print("Hello World !")
print("Utilisateur :", pseudo)
print("Niveau :", niveau)

resultat = 10 + 20

print("Résultat :", resultat)`
  },

  cpp: {
    name: "C++",
    file: "main.cpp",
    icon: "C++",
    starter: `#include <iostream>
using namespace std;

int main() {

    string pseudo = "Developer";

    cout << "Hello World !" << endl;
    cout << pseudo << endl;

    int resultat = 10 + 20;

    cout << resultat << endl;

    return 0;
}`
  },

  sql: {
    name: "SQL",
    file: "database.sql",
    icon: "SQL",
    starter: `-- CREATION D'UNE TABLE

CREATE TABLE utilisateurs (
  id INTEGER,
  pseudo TEXT,
  niveau INTEGER
);

-- AJOUTER UN UTILISATEUR

INSERT INTO utilisateurs
VALUES (1, 'Developer', 1);

-- AFFICHER LES UTILISATEURS

SELECT * FROM utilisateurs;`
  },

  swift: {
    name: "Swift",
    file: "main.swift",
    icon: "SW",
    starter: `import Foundation

let pseudo = "Developer"
let niveau = 1

print("Hello World !")
print("Utilisateur : \\(pseudo)")
print("Niveau : \\(niveau)")

let resultat = 10 + 20

print(resultat)`
  },

  csharp: {
    name: "C#",
    file: "Program.cs",
    icon: "CS",
    starter: `using System;

class Program {
    static void Main() {

        string pseudo = "Developer";

        Console.WriteLine("Hello World !");
        Console.WriteLine(pseudo);

        int resultat = 10 + 20;

        Console.WriteLine(resultat);
    }
}`
  }
};

// -----------------------------
// INITIALISATION
// -----------------------------

function getProjectKey(lang) {
  return "ca_project_" + lang;
}

function updateLines() {
  const count = editor.value.split("\n").length;

  lineNumbers.textContent = Array.from(
    { length: count },
    (_, i) => i + 1
  ).join("\n");

  document.getElementById("lineCount").textContent =
    "Ln " + count;
}

function print(message, type = "") {
  const line = document.createElement("div");
  line.className = "output-line " + type;
  line.textContent = String(message);
  output.appendChild(line);
  output.scrollTop = output.scrollHeight;
}

function clearConsole() {
  output.innerHTML = "";
}

function loadLanguage(lang) {
  if (!languages[lang]) return;

  currentLanguage = lang;

  const data = languages[lang];

  const saved = localStorage.getItem(getProjectKey(lang));

  editor.value = saved !== null ? saved : data.starter;

  document.getElementById("fileName").textContent = data.file;
  document.getElementById("fileIcon").textContent = data.icon;
  document.getElementById("breadcrumb").textContent = data.file;
  document.getElementById("statusLanguage").textContent = data.name;

  document.querySelectorAll(".lang").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.lang === lang
    );
  });

  updateLines();
  closePanels();
}

// -----------------------------
// CHANGER DE LANGAGE
// -----------------------------

document.querySelectorAll(".lang").forEach(button => {
  button.addEventListener("click", () => {
    loadLanguage(button.dataset.lang);
  });
});

// -----------------------------
// EDITEUR
// -----------------------------

editor.addEventListener("input", updateLines);

editor.addEventListener("keydown", event => {

  if (event.key === "Tab") {
    event.preventDefault();

    const start = editor.selectionStart;
    const end = editor.selectionEnd;

    editor.value =
      editor.value.substring(0, start) +
      "  " +
      editor.value.substring(end);

    editor.selectionStart =
      editor.selectionEnd = start + 2;

    updateLines();
  }

  if (event.key === "Enter") {
    setTimeout(updateLines, 0);
  }
});

// -----------------------------
// SAUVEGARDE
// -----------------------------

function saveProject() {
  localStorage.setItem(
    getProjectKey(currentLanguage),
    editor.value
  );

  print("Projet sauvegardé localement.", "success");
}

document.getElementById("saveBtn")
  .addEventListener("click", saveProject);

// Sauvegarde automatique
editor.addEventListener("input", () => {
  localStorage.setItem(
    getProjectKey(currentLanguage),
    editor.value
  );
});

// -----------------------------
// EXECUTION JAVASCRIPT
// -----------------------------

function runJavaScript(code) {

  const safeCode = code.replace(
    /<\/script/gi,
    "<\\/script"
  );

  const source = `
    <!DOCTYPE html>
    <html>
    <body>
    <script>
    (() => {
      const send = (type, args) => {
        parent.postMessage({
          academy: true,
          type,
          message: args.map(value => {
            try {
              if (typeof value === "string") return value;
              if (value instanceof Error) return value.message;
              return JSON.stringify(value);
            } catch(e) {
              return String(value);
            }
          }).join(" ")
        }, "*");
      };

      console.log = (...args) => send("log", args);
      console.info = (...args) => send("log", args);
      console.warn = (...args) => send("warn", args);
      console.error = (...args) => send("error", args);

      window.onerror = (message) => {
        send("error", [message]);
      };

      try {
        ${safeCode}
      } catch(error) {
        send("error", [error.message]);
      }
    })();
    <\/script>
    </body>
    </html>
  `;

  const frame = document.createElement("iframe");

  frame.setAttribute("sandbox", "allow-scripts");
  frame.style.display = "none";

  document.body.appendChild(frame);

  frame.srcdoc = source;

  setTimeout(() => frame.remove(), 10000);
}

// Recevoir les messages de la console isolée
window.addEventListener("message", event => {

  if (event.source !== document.querySelector(
    "#previewFrame"
  ).contentWindow && !event.data?.academy) {
    return;
  }

  if (!event.data?.academy) return;

  const type = event.data.type === "error"
    ? "error"
    : event.data.type === "warn"
    ? ""
    : "";

  print(event.data.message, type);
});

// -----------------------------
// APERCU HTML / CSS
// -----------------------------

function runPreview() {

  let html = "";

  if (currentLanguage === "html") {
    html = editor.value;
  }

  if (currentLanguage === "css") {
    html = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>${editor.value.replace(/<\/style/gi, "<\\/style")}</style>
      </head>
      <body>
        <h1>CODE ACADEMY</h1>
        <p>Voici ton aperçu CSS.</p>
        <button>Mon bouton</button>
      </body>
      </html>
    `;
  }

  if (currentLanguage === "javascript") {
    html = `
      <!DOCTYPE html>
      <html>
      <body>
        <h2>JavaScript Preview</h2>
        <p>Regarde les résultats dans la console.</p>
        <script>${editor.value.replace(/<\/script/gi, "<\\/script")}<\/script>
      </body>
      </html>
    `;
  }

  previewFrame.srcdoc = html;
  previewPanel.classList.add("open");
}

// -----------------------------
// EXECUTER
// -----------------------------

document.getElementById("runBtn")
  .addEventListener("click", () => {

    clearConsole();

    print(
      "> Exécution : " + languages[currentLanguage].name
    );

    if (currentLanguage === "javascript") {
      runJavaScript(editor.value);
    }

    else if (
      currentLanguage === "html" ||
      currentLanguage === "css"
    ) {
      runPreview();
      print("Aperçu généré.", "success");
    }

    else {
      print(
        "Ce langage nécessite un moteur externe pour exécuter le code.",
        "error"
      );

      print(
        "Tu peux utiliser cet éditeur pour écrire et sauvegarder tes programmes."
      );
    }
  });

// -----------------------------
// CONSOLE
// -----------------------------

document.getElementById("clearBtn")
  .addEventListener("click", clearConsole);

// -----------------------------
// FERMER LES PANNEAUX
// -----------------------------

function closePanels() {
  learningPanel.classList.remove("open");
  previewPanel.classList.remove("open");
}

document.getElementById("closePreview")
  .addEventListener("click", () => {
    previewPanel.classList.remove("open");
  });

document.getElementById("closePanel")
  .addEventListener("click", () => {
    learningPanel.classList.remove("open");
  });

// -----------------------------
// COURS
// -----------------------------

const lessons = {

  javascript: [
    ["Variables", "Découvre let, const et les types de données.", `let nom = "Alex";
let age = 15;

console.log(nom);
console.log(age);`],

    ["Conditions", "Apprends à utiliser if, else et les comparaisons.", `let age = 18;

if (age >= 18) {
  console.log("Majeur");
} else {
  console.log("Mineur");
}`],

    ["Boucles", "Répète des instructions avec for.", `for (let i = 1; i <= 5; i++) {
  console.log("Tour " + i);
}`],

    ["Fonctions", "Crée tes propres fonctions.", `function addition(a, b) {
  return a + b;
}

console.log(addition(10, 20));`]
  ],

  python: [
    ["Variables", "Stocker des informations.", `nom = "Alex"
age = 15

print(nom)
print(age)`],

    ["Conditions", "Utiliser if et else.", `age = 18

if age >= 18:
    print("Majeur")
else:
    print("Mineur")`],

    ["Boucles", "Répéter des instructions.", `for i in range(5):
    print(i)`],

    ["Fonctions", "Créer des fonctions.", `def addition(a, b):
    return a + b

print(addition(10, 20))`]
  ],

  html: [
    ["Structure HTML", "Découvre les balises principales.", `<h1>Bonjour</h1>
<p>Mon premier paragraphe.</p>`],

    ["Liens", "Créer un lien.", `<a href="https://example.com">
  Visiter le site
</a>`],

    ["Images", "Afficher une image.", `<img src="photo.jpg" alt="Photo">`]
  ],

  css: [
    ["Couleurs", "Modifier les couleurs.", `body {
  background: black;
  color: white;
}`],

    ["Flexbox", "Aligner les éléments.", `.container {
  display: flex;
  justify-content: center;
  align-items: center;
}`]
  ],

  cpp: [
    ["Premier programme", "Découvre cout et main.", `#include <iostream>
using namespace std;

int main() {
  cout << "Hello World";
  return 0;
}`]
  ],

  sql: [
    ["SELECT", "Récupérer des données.", `SELECT * FROM utilisateurs;`]
  ],

  swift: [
    ["Variables", "Découvre let et var.", `let nom = "Alex"
var niveau = 1

print(nom)
print(niveau)`]
  ],

  csharp: [
    ["Premier programme", "Utilise Console.WriteLine.", `using System;

Console.WriteLine("Hello World");`]
  ]
};

// -----------------------------
// AFFICHAGE DES COURS
// -----------------------------

function openCourses() {

  closePanels();
  learningPanel.classList.add("open");

  document.getElementById("panelTitle").textContent =
    "Mes cours";

  const content = document.getElementById("panelContent");
  content.innerHTML = "";

  const courseList = lessons[currentLanguage] || [];

  courseList.forEach((lesson, index) => {

    const completed = completedLessons.includes(
      currentLanguage + "_" + index
    );

    const card = document.createElement("div");
    card.className = "course-card";

    const title = document.createElement("h3");
    title.textContent =
      (completed ? "✓ " : "▹ ") +
      "Leçon " + (index + 1) + " : " + lesson[0];

    const description = document.createElement("p");
    description.textContent = lesson[1];

    const button = document.createElement("button");
    button.textContent = "Ouvrir la leçon";

    button.addEventListener("click", () => {

      editor.value = lesson[2];

      updateLines();
      closePanels();

      print(
        "Leçon chargée : " + lesson[0],
        "success"
      );

      completedLessons.push(
        currentLanguage + "_" + index
      );

      completedLessons = [...new Set(completedLessons)];

      localStorage.setItem(
        "ca_progress",
        JSON.stringify(completedLessons)
      );
    });

    card.append(title, description, button);
    content.appendChild(card);
  });
}

document.getElementById("coursesBtn")
  .addEventListener("click", openCourses);

// -----------------------------
// MES PROJETS
// -----------------------------

document.getElementById("projectsBtn")
  .addEventListener("click", () => {

    closePanels();
    learningPanel.classList.add("open");

    document.getElementById("panelTitle").textContent =
      "Mes projets";

    const content = document.getElementById("panelContent");
    content.innerHTML = "";

    Object.entries(languages).forEach(([key, data]) => {

      const card = document.createElement("div");
      card.className = "course-card";

      const title = document.createElement("h3");
      title.textContent = data.icon + " " + data.file;

      const description = document.createElement("p");
      description.textContent =
        "Projet " + data.name + " enregistré sur cet appareil.";

      const button = document.createElement("button");
      button.textContent = "Ouvrir";

      button.addEventListener("click", () => {
        loadLanguage(key);
      });

      card.append(title, description, button);
      content.appendChild(card);
    });
  });

// -----------------------------
// PROGRESSION
// -----------------------------

document.getElementById("progressBtn")
  .addEventListener("click", () => {

    closePanels();
    learningPanel.classList.add("open");

    document.getElementById("panelTitle").textContent =
      "Ma progression";

    const content = document.getElementById("panelContent");

    const total = Object.values(lessons)
      .reduce((sum, items) => sum + items.length, 0);

    const completed = Math.min(completedLessons.length, total);

    const percentage = total
      ? Math.round(completed / total * 100)
      : 0;

    content.innerHTML = `
      <div class="course-card">
        <h3>Progression générale</h3>
        <p>${completed} leçons validées sur ${total}</p>
        <p>${percentage}% terminé</p>
        <div style="
          height:9px;
          background:#293c51;
          border-radius:20px;
          margin-top:15px;
          overflow:hidden;
        ">
          <div style="
            height:100%;
            width:${percentage}%;
            background:#379bff;
          "></div>
        </div>
      </div>
    `;
  });

// -----------------------------
// DEMARRAGE
// -----------------------------

loadLanguage("javascript");
updateLines();
