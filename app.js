class Task {
    constructor(name, category) {
        this.id = "T-" + Date.now();
        this.name = name;
        this.category = category;
        this.done = false;
        this.date = new Date().toLocaleString("pl-PL");
    }
}

var currentFilter = "wszystkie";

function getTasks() {
    var data = sessionStorage.getItem("tasks");
    if (data) {
        return JSON.parse(data);
    }
    return [];
}

function saveTasks(tasks) {
    sessionStorage.setItem("tasks", JSON.stringify(tasks));
}

function addTask(name, category) {
    var tasks = getTasks();
    var task = new Task(name, category);
    tasks.unshift(task);
    saveTasks(tasks);
}

function deleteTask(id) {
    var tasks = getTasks();
    var result = [];
    for (var i = 0; i < tasks.length; i++) {
        if (tasks[i].id !== id) {
            result.push(tasks[i]);
        }
    }
    saveTasks(result);
    render();
}

function toggleDone(id) {
    var tasks = getTasks();
    for (var i = 0; i < tasks.length; i++) {
        if (tasks[i].id === id) {
            tasks[i].done = !tasks[i].done;
        }
    }
    saveTasks(tasks);
    render();
}

function render() {
    var tasks = getTasks();

    var doneCount = 0;
    for (var i = 0; i < tasks.length; i++) {
        if (tasks[i].done) doneCount++;
    }

    document.getElementById("heroAll").textContent = tasks.length;
    document.getElementById("heroDone").textContent = doneCount;
    document.getElementById("heroLeft").textContent = tasks.length - doneCount;

    var filtered = [];
    for (var i = 0; i < tasks.length; i++) {
        if (currentFilter === "wszystkie") {
            filtered.push(tasks[i]);
        } else if (currentFilter === "wykonane" && tasks[i].done) {
            filtered.push(tasks[i]);
        } else if (currentFilter === "do zrobienia" && !tasks[i].done) {
            filtered.push(tasks[i]);
        }
    }

    var list = document.getElementById("taskList");
    list.innerHTML = "";

    if (filtered.length === 0) {
        var empty = document.createElement("div");
        empty.className = "empty-msg";
        empty.textContent = "Pusto – dodaj coś!";
        list.appendChild(empty);
        return;
    }

    for (var i = 0; i < filtered.length; i++) {
        var t = filtered[i];

        var row = document.createElement("div");
        row.className = "task-item";
        if (t.done) row.classList.add("done");

        var check = document.createElement("button");
        check.className = "task-check";
        if (t.done) {
            check.classList.add("checked");
            check.textContent = "✓";
        }
        check.setAttribute("data-id", t.id);
        check.addEventListener("click", function() {
            toggleDone(this.getAttribute("data-id"));
        });

        var info = document.createElement("div");
        info.className = "task-info";

        var name = document.createElement("div");
        name.className = "task-name";
        name.textContent = t.name;

        var meta = document.createElement("div");
        meta.className = "task-meta";

        var cat = document.createElement("span");
        cat.className = "task-cat";
        cat.textContent = t.category;

        meta.appendChild(cat);
        meta.appendChild(document.createTextNode(" · " + t.date));

        info.appendChild(name);
        info.appendChild(meta);

        var del = document.createElement("button");
        del.className = "task-delete";
        del.textContent = "Usuń";
        del.setAttribute("data-id", t.id);
        del.addEventListener("click", function() {
            deleteTask(this.getAttribute("data-id"));
        });

        row.appendChild(check);
        row.appendChild(info);
        row.appendChild(del);
        list.appendChild(row);
    }
}

document.querySelectorAll(".nav-btn[data-target]").forEach(function(btn) {
    btn.addEventListener("click", function(e) {
        e.preventDefault();
        var target = this.getAttribute("data-target");
        document.getElementById(target).scrollIntoView({ behavior: "smooth" });
    });
});

document.querySelector("#goBtn").addEventListener("click", function(e) {
    e.preventDefault();
    document.querySelector("#planner").scrollIntoView({ behavior: "smooth" });
});

var filterButtons = document.getElementsByClassName("filter-btn");
for (var i = 0; i < filterButtons.length; i++) {
    filterButtons[i].addEventListener("click", function() {
        var all = document.getElementsByClassName("filter-btn");
        for (var j = 0; j < all.length; j++) {
            all[j].classList.remove("active");
        }
        this.classList.add("active");
        currentFilter = this.getAttribute("data-filter");
        render();
    });
}

document.querySelector("#taskForm").addEventListener("submit", function(e) {
    e.preventDefault();

    var nameInput = document.getElementById("inputTask");
    var catInput = document.getElementById("inputCategory");

    var name = nameInput.value.trim();
    var category = catInput.value;

    if (name.length === 0) {
        nameInput.focus();
        return;
    }

    addTask(name, category);

    nameInput.value = "";
    catInput.value = "ogólne";

    render();
});

render();
