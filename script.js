const API_URL = "http://localhost:5001/students";
const studentTableBody = document.getElementById("studentTableBody");
const studentForm = document.getElementById("studentForm");
const searchInput = document.getElementById("searchInput");
const deleteSelectedBtn = document.getElementById("deleteSelectedBtn");
const submitBtn = document.getElementById("submitBtn");
const formTitle = document.getElementById("formTitle");
const cancelBtn = document.getElementById("cancelBtn");

let allStudents = [];
let editId = null;

async function loadStudents() {
  try {
    const response = await fetch(API_URL);

    if (!response.ok) {
      throw new Error("Failed to fetch students");
    }

    allStudents = await response.json();
    displayStudents(allStudents);
  } catch (error) {
    console.error("Error:", error.message);
  }
}

function displayStudents(students) {
  studentTableBody.innerHTML = "";

  students.forEach((student) => {
    const row = document.createElement("tr");

    row.innerHTML = `
      <td>
        <input type="checkbox" class="row-checkbox" value="${student._id}">
      </td>
      <td>${student.name}</td>
      <td>${student.department}</td>
      <td>${student.score}</td>
      <td>
        <button class="edit-btn" onclick="editStudent('${student._id}')">Edit</button>
      </td>
    `;

    studentTableBody.appendChild(row);
  });
}

studentForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const name = document.getElementById("name").value.trim();
  const department = document.getElementById("department").value.trim();
  const score = document.getElementById("score").value.trim();

  if (!name || !department || !score) {
    alert("Please fill in all fields.");
    return;
  }

  try {
    let response;

    if (editId !== null) {
      response = await fetch(`${API_URL}/${editId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name,
          department,
          score
        })
      });

      if (!response.ok) {
        throw new Error("Failed to update student");
      }

      editId = null;
      formTitle.textContent = "Add Student";
      submitBtn.textContent = "Add Student";
      cancelBtn.style.display = "none";
    } else {
      response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name,
          department,
          score
        })
      });

      if (!response.ok) {
        throw new Error("Failed to add student");
      }
    }

    studentForm.reset();
    loadStudents();
  } catch (error) {
    console.error("Error:", error.message);
  }
});

function editStudent(id) {
  const student = allStudents.find((item) => item._id === id);

  if (!student) return;

  document.getElementById("name").value = student.name;
  document.getElementById("department").value = student.department;
  document.getElementById("score").value = student.score;

  editId = id;
  formTitle.textContent = "Edit Student";
  submitBtn.textContent = "Update Student";
  cancelBtn.style.display = "block";

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}

cancelBtn.addEventListener("click", () => {
  studentForm.reset();
  editId = null;
  formTitle.textContent = "Add Student";
  submitBtn.textContent = "Add Student";
  cancelBtn.style.display = "none";
});

deleteSelectedBtn.addEventListener("click", async () => {
  const checkedBoxes = document.querySelectorAll(".row-checkbox:checked");
  const ids = Array.from(checkedBoxes).map((box) => box.value);

  if (ids.length === 0) {
    alert("Please select at least one student to delete.");
    return;
  }

  const confirmDelete = confirm("Are you sure you want to delete the selected student(s)?");

  if (!confirmDelete) return;

  try {
    const response = await fetch(API_URL, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ ids })
    });

    if (!response.ok) {
      throw new Error("Failed to delete selected students");
    }

    loadStudents();
  } catch (error) {
    console.error("Error:", error.message);
  }
});

searchInput.addEventListener("input", () => {
  const searchValue = searchInput.value.toLowerCase().trim();

  const filteredStudents = allStudents.filter((student) =>
    student.name.toLowerCase().includes(searchValue) ||
    student.department.toLowerCase().includes(searchValue)
  );

  displayStudents(filteredStudents);
});

loadStudents();