import '../scss/transaction.scss';
import $ from "jquery"
import { displayMenu } from './menu';
import { TransactionController } from './controllers/transaction_controller';
import { Transaction } from './models/Transaction';

var loggedInUser=JSON.parse(localStorage.getItem("loggedInUser"));


if (localStorage.getItem("darkMode") === "enabled") {
    $("body").attr("data-bs-theme", "dark");
}else{
    $("body").attr("data-bs-theme", "light");
}

if(!loggedInUser){
    window.location.href = "../authentication/login.html";
}

function validator(){
    let valid= true;
    console.log(loggedInUser.balance);
    if(!$("#montant").val() || parseInt($("#montant").val())<=0){
        alert("Veuillez entrer un montant valide.");
        valid = false;
    }
    if(parseInt($("#montant").val()) > parseInt(loggedInUser.balance) && !$("#typeRevenue").prop('checked')){
        alert("Le montant de la dépense dépasse le solde disponible.");
        valid = false;
    }
    if(!$("#date").val()){
        alert("Veuillez entrer une date valide.");
        valid = false;
    }
    if(!$("#categorie").val() || $("#categorie").val() === ""){
        alert("Veuillez sélectionner une catégorie.");
        valid = false;
    }
    
    return valid;
}

$("#saveTransactionBtn").on("click",function (){
    if(validator()){     
        let t= new Transaction(
        null,
        $("#typeRevenue").prop('checked') ? "revenu" : "dépense",
        parseInt($("#montant").val()),
        $("#categorie").val(),
        $("#date").val(),
        loggedInUser.email,
        null
        );
        TransactionController.addTransaction(t);
    }
});


$("#documentScanne").on("change", function(){
    let file= document.getElementById("documentScanne");
        console.log(file);
        let filepath = file.files[0];
        console.log(filepath);
    TransactionController.scanDocument(filepath,function(montant){
        console.log("Montant extrait : "+ montant);
        if(montant){
            $("#montant").val(montant);
        }else{
            alert("Aucun montant n'a pu être extrait du document. Dsl");
        }
    });
});

let isChatVisible = false;
let deepseekAPIKey = '';
// CORRECTION: Une seule déclaration de loggedInUser
var loggedInUser = JSON.parse(localStorage.getItem("loggedInUser"));

// CORRECTION: Une seule vérification avec le bon chemin
if (!loggedInUser) {
    window.location.href = "../views/authentication/login.html";
}

$(document).ready(function() {
    displayMenu();
    
    // Interface utilisateur pour DeepSeek
    //createDeepSeekUI();
    
    // TransactionController s'il existe
    if (typeof TransactionController !== 'undefined') {
        let timeoutID = setTimeout(function(){
            TransactionController.fetchAllTransactions();
            clearTimeout(timeoutID);
        }, 200);
    }
});

// Créer l'interface utilisateur pour DeepSeek
// function createDeepSeekUI() {
//     const chatHTML = `
//         <div id="deepseek-chat" style="position: fixed; bottom: 20px; right: 20px; width: 350px; background: white; border: 1px solid #ccc; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); z-index: 1000;">
//             <div style="background: #673ab7; color: white; padding: 12px; border-radius: 10px 10px 0 0; display: flex; justify-content: space-between; align-items: center;">
//                 <div>
//                     <span style="font-weight: bold;">Assistant IA</span>
//                     <span id="api-status" style="font-size: 11px; background: #f44336; padding: 2px 8px; border-radius: 12px; margin-left: 8px;">Déconnecté</span>
//                 </div>
//                 <button id="close-chat" style="background: none; border: none; color: white; cursor: pointer; font-size: 20px;">×</button>
//             </div>
            
//             <div id="chat-container" style="height: 300px; overflow-y: auto; padding: 15px; background: #fafafa;">
//                 <div id="chat-messages">
//                     <div class="message assistant-message" style="margin-bottom: 10px; padding: 10px; border-radius: 10px; background: #f0f0f0; border-left: 4px solid #673ab7;">
//                         <strong>Assistant:</strong>
//                         <span class="message-content" style="margin-left: 5px;">
//                             Bonjour ! Je suis votre assistant IA. 
//                             <br><small style="color: #666;">Pour commencer, entrez votre clé API DeepSeek ci-dessous.</small>
//                         </span>
//                     </div>
//                 </div>
//             </div>
            
//             <div style="padding: 15px; border-top: 1px solid #eee;">
//                 <div style="margin-bottom: 10px;">
//                     <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 5px;">
//                         <label style="font-size: 12px; color: #666; font-weight: bold;">CLÉ API DEEPSEEK</label>
//                         <button id="toggle-key" style="background: none; border: none; color: #673ab7; cursor: pointer; font-size: 11px; text-decoration: underline;">
//                             Afficher/Masquer
//                         </button>
//                     </div>
//                     <input type="password" id="api-key-input" 
//                         placeholder="sk-votre_clé_api_ici" 
//                         style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 6px; font-family: monospace; font-size: 13px;"
//                         autocomplete="off">
//                     <div style="display: flex; justify-content: space-between; margin-top: 8px;">
//                         <small style="color: #888; font-size: 11px;">
//                             <a href="https://platform.deepseek.com/api_keys" target="_blank" style="color: #673ab7; text-decoration: none;">
//                                 Obtenir une clé API
//                             </a>
//                         </small>
//                         <button id="test-api" style="background: #4caf50; color: white; border: none; padding: 4px 10px; border-radius: 4px; cursor: pointer; font-size: 11px; font-weight: bold;">
//                             Tester
//                         </button>
//                     </div>
//                 </div>
                
//                 <div style="display: flex; margin-top: 10px;">
//                     <input type="text" id="user-input" 
//                         placeholder="Posez votre question ici..." 
//                         style="flex: 1; padding: 10px; border: 1px solid #ddd; border-radius: 6px; font-size: 14px;"
//                         autocomplete="off">
//                     <button id="send-btn" 
//                             style="margin-left: 10px; padding: 10px 20px; background: #673ab7; color: white; border: none; border-radius: 6px; cursor: pointer; font-weight: bold;"
//                             disabled>
//                         Envoyer
//                     </button>
//                 </div>
//             </div>
//         </div>
//     `;
    
//     $('body').append(chatHTML);
    
//     // Gestion des événements
//     $('#close-chat').click(function() {
//         $('#deepseek-chat').hide();
//     });
    
//     $('#toggle-key').click(function() {
//         const input = $('#api-key-input');
//         const type = input.attr('type') === 'password' ? 'text' : 'password';
//         input.attr('type', type);
//     });
    
//     $('#api-key-input').on('input', function() {
//         window.deepseekAPIKey = $(this).val().trim();
//         if (window.deepseekAPIKey) {
//             localStorage.setItem('deepseek_api_key_temp', window.deepseekAPIKey);
//             updateAPIStatus();
//         }
//     });
    
//     $('#test-api').click(testAPIKey);
//     $('#send-btn').click(sendMessage);
    
//     $('#user-input').keypress(function(e) {
//         if (e.which === 13) {
//             sendMessage();
//         }
//     });
    
//     // Récupérer la clé sauvegardée
//     const savedKey = localStorage.getItem('deepseek_api_key_temp');
//     if (savedKey) {
//         $('#api-key-input').val(savedKey);
//         window.deepseekAPIKey = savedKey;
//         updateAPIStatus();
//     }
    
//     // Mettre à jour le statut initial
//     updateAPIStatus();
// }

function updateAPIStatus() {
    const statusEl = $('#api-status');
    const sendBtn = $('#send-btn');
    
    if (deepseekAPIKey && deepseekAPIKey.startsWith('sk-')) {
        statusEl.text('Connecté').css('background', '#4caf50');
        sendBtn.prop('disabled', false);
    } else if (deepseekAPIKey) {
        statusEl.text('Format invalide').css('background', '#ff9800');
        sendBtn.prop('disabled', true);
    } else {
        statusEl.text('Déconnecté').css('background', '#f44336');
        sendBtn.prop('disabled', true);
    }
}

async function testAPIKey() {
    if (!deepseekAPIKey) {
        showMessage('system', 'Veuillez d\'abord entrer une clé API');
        return;
    }
    
    if (!deepseekAPIKey.startsWith('sk-')) {
        showMessage('system', 'Format invalide. La clé API doit commencer par "sk-"');
        return;
    }
    
    showMessage('system', 'Test de connexion à l\'API DeepSeek...');
    
    try {
        const response = await fetch('https://api.deepseek.com/v1/models', {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${deepseekAPIKey}`
            }
        });
        
        if (response.status === 402) {
            showMessage('system', 'Erreur 402 - Crédits insuffisants.<br>' +
                '1. Allez sur <a href="https://platform.deepseek.com" target="_blank" style="color: #673ab7;">platform.deepseek.com</a><br>' +
                '2. Vérifiez vos crédits dans "Billing"<br>' +
                '3. Rechargez votre compte si nécessaire');
        } else if (response.ok) {
            showMessage('system', 'Connexion réussie ! API DeepSeek est accessible.');
            updateAPIStatus();
        } else {
            const errorText = await response.text();
            showMessage('system', `Erreur ${response.status}: ${response.statusText}`);
        }
    } catch (error) {
        showMessage('system', `Erreur de connexion: ${error.message}`);
    }
}

// Fonction pour envoyer un message
async function sendMessage() {
    const userInput = $('#chatInput').val().trim();
    if (!userInput) return;
    
    if (!deepseekAPIKey) {
        showMessage('system', 'Veuillez d\'abord entrer votre clé API');
        return;
    }
    
    if (!deepseekAPIKey.startsWith('sk-')) {
        showMessage('system', 'Format de clé API invalide. Doit commencer par "sk-"');
        return;
    }
    
    // Ajouter le message de l'utilisateur
    showMessage('user', userInput);
    $('#chatInput').val('').focus();
    
    // Désactiver le bouton pendant l'envoi
    $('#send-btn').prop('disabled', true).text('Envoi...');
    
    // Afficher indicateur de frappe
    const thinkingId = showMessage('assistant', '<div class="typing-indicator" style="display: inline-flex; align-items: center;"><span style="width: 4px; height: 4px; background: #666; border-radius: 50%; margin: 0 2px; animation: blink 1.4s infinite;"></span><span style="width: 4px; height: 4px; background: #666; border-radius: 50%; margin: 0 2px; animation: blink 1.4s infinite 0.2s;"></span><span style="width: 4px; height: 4px; background: #666; border-radius: 50%; margin: 0 2px; animation: blink 1.4s infinite 0.4s;"></span></div>', true);
    
    try {
        const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${deepseekAPIKey}`
            },
            body: JSON.stringify({
                model: 'deepseek-chat',
                messages: [{ role: 'user', content: userInput }],
                temperature: 0.7,
                max_tokens: 500,
                stream: false  // Désactiver le streaming pour simplifier
            })
        });
        
        // Réactiver le bouton
        $('#send-btn').prop('disabled', false).text('Envoyer');
        
        if (response.status === 402) {
            throw new Error('402 - Paiement requis. Vérifiez vos crédits sur platform.deepseek.com');
        }
        
        if (!response.ok) {
            throw new Error(`Erreur ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        
        // Supprimer l'indicateur de frappe
        $(`#message-${thinkingId}`).remove();
        
        // Ajouter la réponse
        if (data.choices && data.choices.length > 0) {
            showMessage('assistant', data.choices[0].message.content);
        } else {
            showMessage('assistant', 'Aucune réponse reçue de l\'API');
        }
        
    } catch (error) {
        // Réactiver le bouton en cas d'erreur
        $('#send-btn').prop('disabled', false).text('Envoyer');
        
        $(`#message-${thinkingId}`).remove();
        
        let errorMessage = error.message;
        if (error.message.includes('402')) {
            errorMessage = 'Erreur 402 - Crédits insuffisants.<br>' +
                        'Veuillez recharger votre compte sur <a href="https://platform.deepseek.com" target="_blank" style="color: #673ab7;">platform.deepseek.com</a>';
        }
        
        showMessage('system', errorMessage);
    }
}

// Fonction pour ajouter un message dans le chat
function showMessage(role, content, isHtml = false) {
    const messageId = 'msg-' + Date.now();
    const isUser = role === 'user';
    const isSystem = role === 'system';
    
    let messageHTML;
    
    if (isSystem) {
        messageHTML = `
            <div id="message-${messageId}" class="message system-message" 
                style="margin-bottom: 10px; padding: 8px; border-radius: 8px; 
                        background: #fff8e1; border: 1px solid #ffd54f;
                        font-size: 13px; color: #5d4037;">
                <span class="message-content">${isHtml ? content : escapeHtml(content)}</span>
            </div>
        `;
    } else {
        messageHTML = `
            <div id="message-${messageId}" class="message ${isUser ? 'user-message' : 'assistant-message'}" 
                style="margin-bottom: 10px; padding: 10px; border-radius: 10px; 
                        background: ${isUser ? '#e3f2fd' : '#f0f0f0'}; 
                        border-left: 4px solid ${isUser ? '#2196f3' : '#673ab7'};
                        text-align: ${isUser ? 'right' : 'left'};">
                <strong style="color: ${isUser ? '#1565c0' : '#5e35b1'};">${isUser ? 'Vous' : 'Assistant'}:</strong>
                <span class="message-content" style="margin-left: 8px; display: inline-block;">
                    ${isHtml ? content : escapeHtml(content)}
                </span>
            </div>
        `;
    }
    
    $('#chatMessages').append(messageHTML);
    
    // Faire défiler vers le bas
    const container = $('#chat-container');
    if(container.lenght > 0){
        container.scrollTop(container[0].scrollHeight);
    }
    
    return messageId;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Ajouter le CSS pour l'animation de frappe
const style = document.createElement('style');
style.textContent = `
    @keyframes blink {
        0%, 100% { opacity: 0.2; }
        50% { opacity: 1; }
    }
    
    .typing-indicator span {
        width: 4px;
        height: 4px;
        background: #666;
        border-radius: 50%;
        margin: 0 2px;
    }
`;
document.head.appendChild(style);


export async function chatWithDeepSeek(prompt, apiKey) {
    const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
            model: 'deepseek-chat',
            messages: [{ role: 'user', content: prompt }],
            temperature: 0.7
        })
    });
    
    const data = await response.json();
    return data.choices[0].message.content;
}


// Bouton Assistant IA
    $('#aiAssistantBtn').click(function() {
    toggleChat();
    });

// Minimiser le chat
$('#minimizeChat').click(function() {
    $('#deepseek-chat').removeClass('active');
    $('#aiAssistantBtn').removeClass('active');
    isChatVisible = false;
});

// Toggle affichage clé API
$('#toggleApiKey').click(function() {
    const input = $('#apiKeyInput');
    const type = input.attr('type') === 'password' ? 'text' : 'password';
    input.attr('type', type);
    $(this).find('i').toggleClass('bi-eye bi-eye-slash');
});

// Tester la clé API
$('#testApiBtn').click(testAPIKey);

// Envoyer message chat
$('#sendChatBtn').click(sendMessage);

$('#chatInput').keypress(function(e) {
    if (e.which === 13) {
        sendMessage();
    }
});

// Sauvegarde de la clé API
$('#apiKeyInput').on('input', function() {
    deepseekAPIKey = $(this).val().trim();
    if (deepseekAPIKey) {
        localStorage.setItem('deepseek_api_key', deepseekAPIKey);
        updateChatInterface();
    }
});

// Charger la clé API sauvegardée
const savedApiKey = localStorage.getItem('deepseek_api_key');
if (savedApiKey) {
    $('#apiKeyInput').val(savedApiKey);
    deepseekAPIKey = savedApiKey;
    updateChatInterface();
}

function toggleChat() {
    isChatVisible = !isChatVisible;
    if (isChatVisible) {
        $('#deepseek-chat').addClass('active');
        $('#aiAssistantBtn').addClass('active');
        $('#chatInput').focus();
    } else {
        $('#deepseek-chat').removeClass('active');
        $('#aiAssistantBtn').removeClass('active');
    }
}

function updateChatInterface() {
    const chatInput = $('#chatInput');
    const sendBtn = $('#sendChatBtn');
    const status = $('#chatStatus');

    if (deepseekAPIKey && deepseekAPIKey.startsWith('sk-')) {
        chatInput.prop('disabled', false);
        sendBtn.prop('disabled', false);
        status.text('Connecté').css('color', '#4caf50');
    } else if (deepseekAPIKey) {
        chatInput.prop('disabled', true);
        sendBtn.prop('disabled', true);
        status.text('Format invalide').css('color', '#ff9800');
    } else {
        chatInput.prop('disabled', true);
        sendBtn.prop('disabled', true);
        status.text('Déconnecté').css('color', '#f44336');
    }
}

$(document).ready(function () {

    $('#testApiBtn').on('click', testAPIKey);

    $('#apiKeyInput').on('input', function () {
        deepseekAPIKey = $(this).val().trim();

        if (deepseekAPIKey.startsWith('sk-')) {
            $('#chatStatus').text('Connecté').css('color', 'green');
            $('#chatInput').prop('disabled', false);
            $('#sendChatBtn').prop('disabled', false);
        } else {
            $('#chatStatus').text('Déconnecté').css('color', 'red');
            $('#chatInput').prop('disabled', true);
            $('#sendChatBtn').prop('disabled', true);
        }
    });

    async function testAPIKey() {
        if (!deepseekAPIKey) {
            alert("Veuillez entrer une clé API");
            return;
        }

        try {
            const res = await fetch('https://api.deepseek.com/v1/models', {
                headers: {
                    'Authorization': `Bearer ${deepseekAPIKey}`
                }
            });

            if (res.ok) {
                alert("Clé API valide !");
            } else {
                alert("Clé invalide ou crédits insuffisants");
            }

        } catch (e) {
            alert("Erreur réseau : " + e.message);
        }
    }

});
