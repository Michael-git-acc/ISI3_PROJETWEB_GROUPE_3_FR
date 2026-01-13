import { ProfileController } from "./controllers/profile_controller.js";
import $ from 'jquery';
import { User } from "./models/User.js";
import { displayMenu } from "./menu.js";
import "../scss/profile.scss"

var loggedInUser=JSON.parse(localStorage.getItem("loggedInUser"));

if(!loggedInUser){
    window.location.href = "../authentication/login.html";
}

$(document).ready(function() {
    const raw = localStorage.getItem("loggedInUser");
    let loggedInUser = null;
    if (raw) {
        loggedInUser = new User();
        loggedInUser.fromObject(JSON.parse(raw));
        ProfileController.initPage(loggedInUser);
    } else {
        console.warn("Aucun utilisateur connecté dans localStorage (clé: loggedInUser).");
        return;
    }

    const editBtn = document.getElementById("editBtn");
    let isEditing = false;

    editBtn.addEventListener("click", function (e) {
        e.preventDefault();
        const inputs = document.querySelectorAll("#userFull, #userEmail, #userPhone");

        if (!isEditing) {
            inputs.forEach(input => {
                input.removeAttribute("readonly");
                input.classList.add("border", "bg-white");
                input.classList.remove("bg-light");
            });

            editBtn.innerHTML = '<i class="bi bi-check2-square me-1"></i>Enregistrer';
            isEditing = true;
        } else {
            const fullName = document.getElementById("userFull").value.trim().split(/\s+/);
            loggedInUser.name = fullName[0] || "";
            loggedInUser.firstname = fullName.slice(1).join(" ") || "";
            loggedInUser.email = document.getElementById("userEmail").value;
            loggedInUser.phone = document.getElementById("userPhone").value;
            localStorage.setItem("loggedInUser", JSON.stringify(loggedInUser.toObject()));

            // JE Rafraîchir l’affichage avec ProfileController
            ProfileController.initPage(loggedInUser);

            // Repasse les champs en lecture seule
            inputs.forEach(input => {
                input.setAttribute("readonly", true);
                input.classList.remove("border", "bg-white");
                input.classList.add("bg-light");
            });

            // Retransforme le bouton en "Edit"
            editBtn.innerHTML = '<i class="bi bi-pencil-square me-1"></i>Edit';
            isEditing = false;
        }
    });
});

$(document).ready(function() {
  $("#notifBtn1").on("click", function(e) {
    e.preventDefault(); 
    // Redirection vers la page notifications
    window.location.href = "../notification/notification.html";
  });
  $("#notifBtn2").on("click", function(e) {
    e.preventDefault(); 
    // Redirection vers la page notifications
    window.location.href = "../notification/notification.html";
  });
});
 $(".nav-dot").on("click", function() {
        var index = $(this).data("index");
        $("#contentArea .page").removeClass("active").fadeOut(200);
        $("#contentArea .page").eq(index).fadeIn(200).addClass("active");
        $(".nav-dot").removeClass("active").addClass("inactive");
        $(this).removeClass("inactive").addClass("active");
    });
    $(document).ready(function() {
  // Ici nous verifions que le dark mode est active
  if (localStorage.getItem("darkMode") === "enabled") {
    $("body").addClass("dark-mode");
    $("#darkModeSwitch").prop("checked", true);
  }

  // Quand on clique sur le switch
  $("#darkModeSwitch").on("change", function() {
    if ($(this).is(":checked")) {
      $("body").addClass("dark-mode");
      localStorage.setItem("darkMode", "enabled");
    } else {
      $("body").removeClass("dark-mode");
      localStorage.setItem("darkMode", "disabled");
    }
  });
});
$(document).ready(function() {
  displayMenu();
  $("#dBtn").on("click", function(e) {
    e.preventDefault(); 
    // Redirection vers la page de login
    localStorage.setItem("loggedInUser", null)
    window.location.href = "../authentication/login.html";
  });
});
$(document).ready(function() {
  $("#planBtn").on("click", function(e) {
    e.preventDefault(); 
    // Redirection vers la page plans
    window.location.href = "plans.html";
  });
});
$(document).ready(function() {
  $("#retourBtn").on("click", function(e) {
    e.preventDefault(); 
    // Redirection vers la page profile
    window.location.href = "profile_page.html";
  });
});
// const notBtn = document.getElementById('notBtn');
//   const notifIcon = document.getElementById('notifIcon');

//   notBtn.addEventListener('click', () => {
//     // Toggle entre cloche pleine et cloche barrée
//     if (notifIcon.classList.contains('bi-bell-fill')) {
//       notifIcon.classList.remove('bi-bell-fill');
//       notifIcon.classList.add('bi-bell-slash-fill');
//       notifIcon.classList.remove('text-primary');
//       notifIcon.classList.add('text-secondary'); 
//     } else {
//       notifIcon.classList.remove('bi-bell-slash-fill');
//       notifIcon.classList.add('bi-bell-fill');
//       notifIcon.classList.remove('text-secondary');
//       notifIcon.classList.add('text-primary'); 
//     }
//   });




