const firebaseConfig = {
  apiKey: "AIzaSyBF9QglAlIuT4wTYibtrkpGxFVS9nX4or8",
  authDomain: "coffee4zf-c09b4.firebaseapp.com",
  projectId: "coffee4zf-c09b4",
  storageBucket: "coffee4zf-c09b4.firebasestorage.app",
  messagingSenderId: "602191632333",
  appId: "1:602191632333:web:7d4109f46ccf3300219684"
};

const users = {
  "Daniel": 3,
  "Walter": 8,
  "Andreas": 5
};

const coffeePrice = 0.50;

const tableBody = document.getElementById("tableBody");
const userSelect = document.getElementById("userSelect");

function renderUsers() {

  userSelect.innerHTML = "";

  Object.keys(users).forEach(name => {

    const option = document.createElement("option");

    option.value = name;
    option.textContent = name;

    userSelect.appendChild(option);
  });
}

function renderTable() {

  tableBody.innerHTML = "";

  let total = 0;

  Object.entries(users).forEach(([name,count]) => {

    const amount = count * coffeePrice;

    total += amount;

    tableBody.innerHTML += `
      <tr>
        <td>${name}</td>
        <td>${count}</td>
        <td>${amount.toFixed(2)} €</td>
        <td>
          <button class="payButton"
            onclick="resetUser('${name}')">
            Bezahlt
          </button>
        </td>
      </tr>
    `;
  });

  document.getElementById("totalAmount").innerText =
    total.toFixed(2) + " €";
}

window.resetUser = function(name){

  users[name] = 0;

  renderTable();
};

document
.getElementById("addCoffeeBtn")
.addEventListener("click",()=>{

  const user = userSelect.value;

  const amount =
    Number(document.getElementById("amount").value);

  users[user] += amount;

  renderTable();
});

document
.getElementById("newUserBtn")
.addEventListener("click",()=>{

  document.getElementById("newUserArea")
    .style.display = "block";
});

document
.getElementById("saveUserBtn")
.addEventListener("click",()=>{

  const name =
    document.getElementById("newUserName")
    .value.trim();

  if(!name)
    return;

  users[name] = 0;

  renderUsers();

  renderTable();
});

renderUsers();
renderTable();
