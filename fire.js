

import { initializeApp } from "https://www.gstatic.com/firebasejs/12.4.0/firebase-app.js";

import { getFirestore, collection, addDoc, getDocs, deleteDoc, updateDoc, doc, query, orderBy } from "https://www.gstatic.com/firebasejs/12.4.0/firebase-firestore.js";



//  Configuration Firebase (Vos clés)



const firebaseConfig = {

    apiKey: "AIzaSyB3l3zahegTlFwnOXwcOsk5haKgb1bWN6E",

    authDomain: "tableau-14245.firebaseapp.com",

    projectId: "tableau-14245",

    storageBucket: "tableau-14245.firebasestorage.app",

    messagingSenderId: "238265951004",

    appId: "1:238265951004:web:e1c5de4d5db1e13dcd90d9",

    measurementId: "G-EZMXSRXYVH"

};





//  Initialisation de Firebase



const app = initializeApp(firebaseConfig);

const db = getFirestore(app);




// ... (VARIABLES GLOBALES existantes)
let tableBody, form, rechercherInput, statsDiv, formTitle, formContainer;

// --- VARIABLES POUR LA PAGINATION ---
let currentPage = 1; // Page actuelle
const PAGE_SIZE = 5; // Nombre d'éléments par page
let lastVisible = null; // Dernier document de la page actuelle (utilisé comme curseur pour 'Suivant')
let pageHistory = [null]; // Historique des premiers documents de chaque page (pour 'Précédent')





//  FONCTION POUR AJOUTER DES DONNÉES DE BASE



const donneesExemples = [

    { prenom: "Amina", nom: "Fall", age: 29, moyenne: 14.00, estEtudiant: true, isBlocked: false,  },

    { prenom: "Aida", nom: "Diop", age: 18, moyenne: 13.00, estEtudiant: false, isBlocked: false,  },

    { prenom: "Anna", nom: "Ly", age: 31, moyenne: 15.00, estEtudiant: true, isBlocked: false, },

    { prenom: "Nafi", nom: "Lo", age: 34, moyenne: 11.80, estEtudiant: false, isBlocked: false,  },

    { prenom: "Moussa", nom: "Ndiaye", age: 33, moyenne: 9.80, estEtudiant: false, isBlocked: false,},

    { prenom: "Moussa", nom: "Samb", age: 29, moyenne: 13.20, estEtudiant: false, isBlocked: false, },

    { prenom: "Binta", nom: "Wade", age: 23, moyenne: 10.00, estEtudiant: false, isBlocked: false,  },

    { prenom: "Babacar", nom: "Kane", age: 27, moyenne: 14.20, estEtudiant: true, isBlocked: false, },

    { prenom: "Ndeye", nom: "Mbaye", age: 30, moyenne: 13.00, estEtudiant: false, isBlocked: false,  },

    { prenom: "Modou", nom: "Ba", age: 26, moyenne: 12.34, estEtudiant: false, isBlocked: false,  }

];



async function ajouterDonneesInitiales() {

    const usersCollection = collection(db, "users");

    const querySnapshot = await getDocs(usersCollection);

   

    if (querySnapshot.empty) {

        console.log("Ajout des données initiales...");

        for (const data of donneesExemples) {

            await addDoc(usersCollection, data);

        }

    }

}





async function afficherUtilisateurs() {

    if (!tableBody) return;

   

    tableBody.innerHTML = "";

   

   

    const usersQuery = query(collection(db, "users"));

    const querySnapshot = await getDocs(usersQuery);

   

    let count = 0;

    let maxAge = -1;

    let minAge = 999;

    let etudiantMaxAge = null;

    let etudiantMinAge = null;



    querySnapshot.forEach((docSnap) => {

        count++;

        const data = docSnap.data();

        const tr = document.createElement("tr");

        const id = docSnap.id;



        // Logique pour trouver l'âge Max et Min

        const age = data.age;

        if (age > maxAge) {

            maxAge = age;

            etudiantMaxAge = data;

        }

        if (age < minAge) {

            minAge = age;

            etudiantMinAge = data;

        }



        // Logique Bloquer/Débloquer

        const isBlocked = data.isBlocked || false;

       

 

        const blockBtnClass = isBlocked ? "btn-secondary" : "btn-success";

        const blockIcon = isBlocked ? "lock_open" : "lock";

        const blockTooltip = isBlocked ? "Débloquer" : "Bloquer";



        tr.innerHTML = `

             <td>${data.prenom}</td>

             <td>${data.nom}</td>  

             <td class="text-center">${data.age}</td>

             <td class="text-center">${data.moyenne.toFixed(2)}</td>

             <td class="text-center">${data.estEtudiant ? " Oui" : " Non"}</td>

             <td class="text-center">

                 <button class="btn btn-sm ${blockBtnClass} me-1"

                         title="${blockTooltip}"

                         onclick="toggleBlocage('${id}', ${isBlocked})">

                     <span class="material-icons" style="font-size:16px;">${blockIcon}</span>

                 </button>

                 

                 <button class="btn btn-sm btn-warning me-1" onclick="modifierUtilisateur('${id}', '${data.prenom}', '${data.nom}', ${data.age}, ${data.moyenne})">

                     <span class="material-icons" style="font-size:16px;">edit</span>

                 </button>

                 

                 <button class="btn btn-sm btn-danger" onclick="supprimerUtilisateur('${id}')">

                     <span class="material-icons" style="font-size:16px;">delete</span>

                 </button>

             </td>

           `;

        tableBody.appendChild(tr);

    });
   

async function afficherUtilisateurs() {
    if (!tableBody) return; 
    
    tableBody.innerHTML = "";
    
    //  Pagination ---
    let usersQuery = query(
        collection(db, "users"), 
        orderBy("prenom", "asc") 
    );

    const startDoc = pageHistory[currentPage - 1]; 
    if (startDoc) {
        usersQuery = query(usersQuery, startAfter(startDoc));
    }

    usersQuery = query(usersQuery, limit(PAGE_SIZE + 1));


    const querySnapshot = await getDocs(usersQuery);
    const documents = querySnapshot.docs;
    
    let count = 0;

    lastVisible = documents.length > PAGE_SIZE ? documents[PAGE_SIZE - 1] : null;


    documents.slice(0, PAGE_SIZE).forEach((docSnap) => {
        count++;
        const data = docSnap.data();
        const tr = document.createElement("tr");
        const id = docSnap.id;

        
        
        tr.innerHTML = `
             <td>${data.prenom}</td> 
             <td>${data.nom}</td>   
             <td class="text-center">${data.age}</td> 
             <td class="text-center">${data.moyenne.toFixed(2)}</td> 
             <td class="text-center">${data.estEtudiant ? " Oui" : " Non"}</td>
             <td class="text-center">
                 <button class="btn btn-sm ${isBlocked ? "btn-secondary" : "btn-success"} me-1" 
                         title="${isBlocked ? "Débloquer" : "Bloquer"}" 
                         onclick="toggleBlocage('${id}', ${isBlocked})">
                     <span class="material-icons" style="font-size:16px;">${isBlocked ? "lock_open" : "lock"}</span>
                 </button>
                 <button class="btn btn-sm btn-warning me-1" onclick="modifierUtilisateur('${id}', '${data.prenom}', '${data.nom}', ${data.age}, ${data.moyenne})">
                     <span class="material-icons" style="font-size:16px;">edit</span>
                 </button>
                 <button class="btn btn-sm btn-danger" onclick="supprimerUtilisateur('${id}')">
                     <span class="material-icons" style="font-size:16px;">delete</span>
                 </button>
             </td>
           `;
        tableBody.appendChild(tr);
    });
    -
    updatePaginationControls(documents.length > PAGE_SIZE);
}

   

   

    let statsContent = `${count} utilisateur(s) affiché(s)`;

    if (etudiantMaxAge && etudiantMinAge) {

        statsContent += `<br/>`;

        statsContent += `<strong>Plus Âgé</strong> : ${etudiantMaxAge.prenom} ${etudiantMaxAge.nom} (${maxAge} ans)`;

        statsContent += `<br/>`;

        statsContent += `<strong>Moins Âgé</strong> : ${etudiantMinAge.prenom} ${etudiantMinAge.nom} (${minAge} ans)`;

    }



    statsDiv.innerHTML = statsContent;

}









window.toggleBlocage = async function (id, isCurrentlyBlocked) {

    const nouveauStatut = !isCurrentlyBlocked;

    const action = nouveauStatut ? "Bloquer" : "Débloquer";



    if (confirm(`${action} cet utilisateur ?`)) {

        try {

            await updateDoc(doc(db, "users", id), { isBlocked: nouveauStatut });

            afficherUtilisateurs();

        } catch (error) {

            console.error(`Erreur lors de l'opération ${action} :`, error);

        }

    }

};



window.supprimerUtilisateur = async function (id) {

    if (confirm("Supprimer cet utilisateur ?")) {

        await deleteDoc(doc(db, "users", id));

        afficherUtilisateurs();

    }

};



window.modifierUtilisateur = function (id, prenom, nom, age, moyenne) {

    document.getElementById("etudiantId").value = id;

    document.getElementById("prenom").value = prenom;

    document.getElementById("nom").value = nom;

    document.getElementById("age").value = age;

    document.getElementById("moyenne").value = moyenne;

    formTitle.textContent = "Modifier un Étudiant";

    formContainer.style.display = 'block';

};



window.ouvrirModalEtudiant = function (mode) {

    form.reset();

    document.getElementById("etudiantId").value = "";

    formTitle.textContent = "Ajouter un Étudiant";

    formContainer.style.display = 'block';

};







document.addEventListener('DOMContentLoaded', () => {

    // 1. Référencement du DOM

    tableBody = document.querySelector("#tableEtudiants tbody");

    form = document.getElementById("etudiantForm");

    rechercherInput = document.getElementById("rechercher-etudiant");

    statsDiv = document.getElementById("stats");

    formTitle = document.getElementById("formTitle");

    formContainer = document.getElementById("formulaireEtudiant");

   

  

    form.addEventListener("submit", async (e) => {

        e.preventDefault();



        const prenom = document.getElementById("prenom").value.trim();

        const nom = document.getElementById("nom").value.trim();

        const age = parseInt(document.getElementById("age").value);

        const moyenne = parseFloat(document.getElementById("moyenne").value);

       

        const id = document.getElementById("etudiantId").value;



        try {

            if (id) {

                const docRef = doc(db, "users", id);

                await updateDoc(docRef, { prenom, nom, age, moyenne });

                alert("Utilisateur modifié avec succès !");

            } else {

                // Ajout

                await addDoc(collection(db, "users"), {

                    prenom,

                    nom,

                    age,

                    moyenne,

                    estEtudiant: true,

                    isBlocked: false,

                });

                alert("Utilisateur ajouté avec succès !");

            }

           

            formContainer.style.display = 'none';

            form.reset();

            document.getElementById("etudiantId").value = "";

            afficherUtilisateurs();

        } catch (error) {

            console.error("Erreur lors de l'opération Enregistrer/Modifier :", error);

            alert("Une erreur est survenue lors de l'opération.");

        }

    });



    rechercherInput.addEventListener("keyup", () => {

        const filtre = rechercherInput.value.toLowerCase();

        const lignes = tableBody.getElementsByTagName("tr");



        for (let ligne of lignes) {
           const contenu = ligne.textContent.toLowerCase();
           ligne.style.display = contenu.includes(filtre) ? "" : "none";

        }

    });



    // 3. Ajout des données initiales (si la collection est vide)

    ajouterDonneesInitiales();



    // 4. Appel Initial de l'affichage

    afficherUtilisateurs();

}); 




























































