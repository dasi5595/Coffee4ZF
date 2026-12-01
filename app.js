import { initializeApp } from
"https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";

import {
  getDatabase,
  ref,
  set,
  get,
  onValue,
  push
} from
"https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyBF9QglAlIuT4wTYibtrkpGxFVS9nX4or8",
  authDomain: "coffee4zf-c09b4.firebaseapp.com",
  databaseURL: "https://coffee4zf-c09b4-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "coffee4zf-c09b4",
  storageBucket: "coffee4zf-c09b4.firebasestorage.app",
  messagingSenderId: "602191632333",
  appId: "1:602191632333:web:7d4109f46ccf3300219684"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
console.log("APP ERFOLGREICH GESTARTET");

const coffeePrice = 0.20;

const tableBody =
document.getElementById("tableBody");

const userSelect =
document.getElementById("userSelect");

// Benutzerliste laden
function loadUsers() {

  onValue(
    ref(db,"users"),
    snapshot => {

      userSelect.innerHTML = "";

      if(!snapshot.exists())
        return;

      snapshot.forEach(child => {

        const option =
        document.createElement("option");

        option.value = child.key;
        option.textContent = child.key;

        userSelect.appendChild(option);

      });

    });
}

// Neune Benutzer anlegen
document
  .getElementById("newUserBtn")
  .addEventListener("click", () => {

    const area =
      document.getElementById("newUserArea");

    if (area.style.display === "none") {
      area.style.display = "block";
    } else {
      area.style.display = "none";
    }

});

document
  .getElementById("saveUserBtn")
  .addEventListener("click", async () => {

    const name =
      document
        .getElementById("newUserName")
        .value
        .trim();

    if (!name) {
      alert("Bitte einen Namen eingeben.");
      return;
    }

    const existingUser = await get(
      ref(db, "users/" + name)
    );

    if (existingUser.exists()) {
      alert("Benutzer existiert bereits.");
      return;
    }

    await set(
      ref(db, "users/" + name),
      true
    );

    await set(
      ref(db, "coffeeList/" + name),
      {
        count: 0
      }
    );

    // Eingabefeld leeren
    document.getElementById("newUserName").value = "";

    // Bereich wieder ausblenden
    document.getElementById("newUserArea").style.display = "none";

  });

//Kaffee hinzufuegen
document
.getElementById("addCoffeeBtn")
.addEventListener("click",
async () => {

  const user =
  userSelect.value;

  const amount =
  Number(
    document
    .getElementById("amount")
    .value
  );

  const userRef =
  ref(db,"coffeeList/"+user);

  const snapshot =
  await get(userRef);

  let count = 0;

  if(snapshot.exists())
    count = snapshot.val().count;

  count += amount;

  await set(
    userRef,
    {
      count
    }
  );

});

//Tabelle live anzeigen
function loadCoffeeList(){

onValue(
ref(db,"coffeeList"),
(snapshot)=>{

  tableBody.innerHTML = "";

  let total = 0;

  if(!snapshot.exists())
    return;

  const data =
  snapshot.val();

  Object.entries(data)
  .forEach(([name,info])=>{

      const count =
      info.count;

      const amount =
      count * coffeePrice;

      total += amount;

      tableBody.innerHTML += `
      <tr>
          <td>${name}</td>
          <td>${count}</td>
          <td>${amount.toFixed(2)} €</td>
          <td>
              <button
                class="payButton"
                onclick="resetUser('${name}')">
                Bezahlen
              </button>

              <button
                class="deleteButton"
                onclick="deleteUser('${name}')">
                Löschen
              </button>
          </td>
      </tr>
      `;

  });

  document
  .getElementById("totalAmount")
  .innerText =
  total.toFixed(2) + " €";

});
}

//Bezahlbutton
window.resetUser = async function(name) {

  const snapshot =
    await get(
      ref(db, "coffeeList/" + name)
    );

  if (!snapshot.exists()) {
    return;
  }

  const data = snapshot.val();

  const count =
    Number(data.count || 0);

  const amount =
    Number(count * coffeePrice);
  
  // PAYPAL.ME
  if (!confirm(`Zahlung von ${amount.toFixed(2)} € öffnen?`)) {
      return;
  }
  
  window.open(
    "https://www.paypal.me/CoffeeforZF/" + amount.toFixed(2).replace(".", ","),
    "_blank"
  );
  
  console.log(
    "Reset:",
    name,
    count,
    coffeePrice,
    amount
  );

  await push(
    ref(db, "payments"),
    {
      name: name,
      amount: amount,
      date: new Date().toISOString()
    }
  );

  await set(
    ref(db, "coffeeList/" + name),
    {
      count: 0
    }
  );

};

//Benutzer loeschen
window.deleteUser = async function(name) {

  const confirmDelete =
    confirm(
      `Benutzer "${name}" wirklich löschen?`
    );

  if (!confirmDelete) {
    return;
  }

  await push(
    ref(db, "deletes"),
    {
      name: name,
      amount: amount,
      date: new Date().toISOString()
    }
  );
  
  await set(
    ref(db, "coffeeList/" + name),
    null
  );

  await set(
    ref(db, "users/" + name),
    null
  );

};


loadUsers();
loadCoffeeList();
