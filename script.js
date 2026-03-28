/* -------------------------------------------------------------------
   ORCA CHAT v4.1: MOTOR DE MENSAGENS & HANDSHAKE PLATINUM
   ------------------------------------------------------------------- */

// 🛡️ FIX: Nome do recurso definido uma única vez (Fim da recursão infinita)
const resourceName = window.GetParentResourceName ? window.GetParentResourceName() : 'orca_chat';
let currentChannel = 'local';

$(document).ready(function() {
    // GATILHOS DE ENTRADA (ESTILO IMAGE 2)
    document.addEventListener('keyup', (e) => {
        if (e.key === "Escape") closeChat();
    });

    const inputChat = document.getElementById('chat-input');
    if (inputChat) {
        inputChat.addEventListener('keyup', (e) => {
            if (e.key === 'Enter') sendMessage();
        });
    }

    // Switch Channels
    window.selectChannel = function(element, chan) {
        $('.chan-btn').removeClass('active');
        $(element).addClass('active');
        currentChannel = chan;
        $('#chat-input').attr('placeholder', `O QUE VOCÊ ESTÁ PENSANDO EM ${chan.toUpperCase()}?`);
        $('#chat-input').focus();
    };

    // Handle NUI Messages
    window.addEventListener('message', function(event) {
        const item = event.data;

        if (item.action === "openChat") {
            $('#chat-root').addClass('active').removeClass('pointer-events-none opacity-0');
            $('#chat-input').focus();
        }

        if (item.action === "addMessage") {
            addMessageToFeed(item.data);
        }

        if (item.action === "showAlert") {
            // Lógica de Alertas (Aviso STAFF ou PD)
            showAlertMessage(item);
        }
    });
});

function addMessageToFeed(data) {
    const list = $('#message-list');
    
    // Classe Dinâmica baseada no Canal (Image 2 Style)
    const channelClass = `msg-${data.channel}`; 
    const channelTag = data.channel.toUpperCase();

    // Injeção de Bloco Sólido com ID e Autor (Image 2)
    const html = `
        <div class="msg-block ${channelClass}">
            <b>[${channelTag}]</b> 
            <span style="opacity: 0.6; margin-right: 5px;">#${data.user_id || '0'}</span> 
            <span style="font-weight: 600;">${data.sender}:</span> 
            <span style="margin-left: 6px;">${data.msg}</span>
        </div>
    `;

    list.append(html);
    
    // Scroll Automático de Elite
    list.scrollTop(list.prop("scrollHeight"));
    if (list.children().length > 50) list.children().first().remove();
}

function sendMessage() {
    const input = document.getElementById('chat-input');
    if (!input) return;

    const msg = input.value.trim();
    
    if (msg.length > 0) {
        // Envio POST sem converter para JSON (Fim do travamento v4.1)
        fetch(`https://${resourceName}/sendMessage`, {
            method: 'POST',
            body: JSON.stringify({
                channel: currentChannel || 'local',
                message: msg
            })
        }).catch(() => {});
        
        input.value = ''; // Limpeza instantânea
    }
    closeChat();
}

function closeChat() {
    $('#chat-root').removeClass('active').addClass('pointer-events-none opacity-0');
    
    // Notificação ao Lua para liberar NUI Focus (Fim do travamento v4.1)
    fetch(`https://${resourceName}/closeChat`, {
        method: 'POST',
        body: JSON.stringify({})
    }).catch(() => {});
}

function showAlertMessage(d) {
    const id = 'alert-' + Math.floor(Math.random() * 10000);
    let htmlElement = '';

    if (d.type === 'staff') {
        htmlElement = `<div class="alert-staff" id="${id}"><div class="staff-icon"><i data-lucide="triangle-alert"></i></div><div class="staff-content"><strong>Aviso ao servidor: <span>ORCA RP</span></strong><p>${d.message}</p></div></div>`;
    } else if (d.type === 'police') {
        htmlElement = `<div class="alert-police" id="${id}"><div class="police-badge">Perímetro fechado</div><p class="police-msg">${d.message}</p><div class="police-footer">Enviado por: <b>${d.sender}</b></div></div>`;
    }

    $('#alert-layer').append(htmlElement);
    if (window.lucide) window.lucide.createIcons();
    setTimeout(() => { $(`#${id}`).fadeOut(800, function() { $(this).remove(); }); }, 12000);
}
