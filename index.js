const storageKey = "tasks";
const listElement = document.querySelector(".to-do__list");
const formElement = document.querySelector(".to-do__form");
const inputElement = document.querySelector(".to-do__input");
const itemTemplate = document.querySelector("#to-do__item-template");
const itemPrototype = itemTemplate.content.querySelector(".to-do__item");

let items = [
  "Сделать проектную работу",
  "Полить цветы",
  "Пройти туториал по Реакту",
  "Сделать фронт для своего проекта",
  "Прогуляться по улице в солнечный день",
  "Помыть посуду",
];

function loadTasks() {
  try {
    const savedTasks = JSON.parse(localStorage.getItem(storageKey));

    if (
      Array.isArray(savedTasks) &&
      savedTasks.every((task) => typeof task === "string")
    ) {
      return savedTasks;
    }
  } catch {
    // Use the initial tasks if the saved list cannot be read.
  }

  return items;
}

function getTasksFromDOM() {
  const itemsNamesElements = listElement.querySelectorAll(".to-do__item-text");
  const tasks = [];

  itemsNamesElements.forEach((textElement) => {
    tasks.push(textElement.textContent);
  });

  return tasks;
}

function saveTasks(tasks) {
  localStorage.setItem(storageKey, JSON.stringify(tasks));
}

function persistTasks() {
  items = getTasksFromDOM();
  saveTasks(items);
}

function createItem(item) {
  const clone = itemPrototype.cloneNode(true);
  const textElement = clone.querySelector(".to-do__item-text");
  const deleteButton = clone.querySelector(".to-do__item-button_type_delete");
  const duplicateButton = clone.querySelector(".to-do__item-button_type_duplicate");
  const editButton = clone.querySelector(".to-do__item-button_type_edit");

  textElement.textContent = item;

  deleteButton.addEventListener("click", () => {
    clone.remove();
    persistTasks();
  });

  duplicateButton.addEventListener("click", () => {
    const itemName = textElement.textContent;
    const newItem = createItem(itemName);

    listElement.prepend(newItem);
    persistTasks();
  });

  let previousText = item;

  editButton.addEventListener("click", () => {
    previousText = textElement.textContent;
    textElement.setAttribute("contenteditable", "true");
    textElement.focus();
  });

  textElement.addEventListener("blur", () => {
    if (!textElement.isContentEditable) return;

    textElement.textContent = textElement.textContent.trim() || previousText;
    textElement.setAttribute("contenteditable", "false");
    persistTasks();
  });

  textElement.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.isComposing && textElement.isContentEditable) {
      event.preventDefault();
      textElement.blur();
    }
  });

  textElement.addEventListener("paste", (event) => {
    event.preventDefault();

    const selection = window.getSelection();

    if (!selection?.rangeCount || !textElement.contains(selection.anchorNode)) return;

    const range = selection.getRangeAt(0);
    const pastedText = event.clipboardData.getData("text/plain");
    const textNode = document.createTextNode(pastedText.replace(/\r?\n/g, " "));

    range.deleteContents();
    range.insertNode(textNode);
    range.setStartAfter(textNode);
    range.collapse(true);
    selection.removeAllRanges();
    selection.addRange(range);
  });

  textElement.addEventListener("drop", (event) => {
    event.preventDefault();
  });

  return clone;
}

formElement.addEventListener("submit", (event) => {
  event.preventDefault();

  const task = inputElement.value.trim();

  if (!task) return;

  listElement.prepend(createItem(task));
  persistTasks();
  inputElement.value = "";
});

items = loadTasks();
items.forEach((item) => listElement.append(createItem(item)));

