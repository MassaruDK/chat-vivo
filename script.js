/* -------------------------------------------------------------------
   HANDSHAKE v3.0 PLATINUM: DINAMIC PROTOCOL (JS/LUA)
   ------------------------------------------------------------------- */

let currentChannel = 'local';

$(document).ready(function() {
    // GATILHOS DE EVENTO (Engine v3.0)
    document.addEventListener('keyup', (e) => {
        if (e.key === "Escape") closeChat();
    });

    document.getElementById('chat-input').addEventListener('keyup', (e) => {
        if (e.key === 'Enter') sendMessage();
    });

    // Switch Channels
    window.selectChannel = function(element, chan) {
        $('.chan-btn').removeClass('active');
        $(element).addClass('active');
        currentChannel = chan;
        $('#chat-input').attr('placeholder', `Mensagem em ${chan.toUpperCase()}...`);
        $('#chat-input').focus();
    };

    // Handle NUI Events
    window.addEventListener('message', function(event) {
        const item = event.data;

        if (item.action === "openChat") {
            $('#chat-root').addClass('active');
            $('#chat-input').focus();
        }

        if (item.action === "addMessage") {
            addMessageToFeed(item.data);
        }

        if (item.action === "showAlert") {
            const d = item;
            const id = 'alert-' + Math.floor(Math.random() * 10000);
            let htmlElement = '';

            if (d.type === 'staff') {
                htmlElement = `
                    <div class="alert-staff" id="${id}">
                        <div class="staff-icon"><i data-lucide="triangle-alert"></i></div>
                        <div class="staff-content">
                            <strong>Aviso ao servidor: <span>ORCA RP</span></strong>
                            <p>${d.message}</p>
                        </div>
                    </div>`;
            } else if (d.type === 'police') {
                htmlElement = `
                    <div class="alert-police" id="${id}">
                        <div class="police-badge">Perímetro fechado</div>
                        <p class="police-msg">${d.message}</p>
                        <div class="police-footer">Enviado por: <b>${d.sender}</b></div>
                    </div>`;
            }

            $('#alert-layer').append(htmlElement);
            if (window.lucide) window.lucide.createIcons();
            
            setTimeout(() => {
                $(`#${id}`).fadeOut(800, function() { $(this).remove(); });
            }, 12000);
        }
    });
});

function addMessageToFeed(data) {
    const list = $('#message-list');
    const html = `<div class="msg-block channel-${data.channel}"><b>[${data.channel.toUpperCase()}]</b> ${data.sender}: ${data.msg}</div>`;
    list.append(html);
    list.scrollTop(list.prop("scrollHeight"));
    if (list.children().length > 40) list.children().first().remove();
}

const sendMessage = () => {
    const input = document.getElementById('chat-input');
    const msg = input.value.trim();
    
    if (msg.length > 0) {
        // Envio POST com URL Dinâmica do Resource
        fetch(`https://${GetParentResourceName()}/sendMessage`, {
            method: 'POST',
            body: JSON.stringify({
                channel: currentChannel || 'local',
                message: msg
            })
        })
        .then(resp => resp.json())
        .catch(() => {}); // Proteção Regra 1 Orca
        
        input.value = ''; // Limpeza de buffer
    }
    closeChat();
};

const closeChat = () => {
    document.getElementById('chat-root').classList.remove('active');
    
    // Notificação de encerramento para liberar o Focus Lua
    fetch(`https://${GetParentResourceName()}/closeChat`, {
        method: 'POST',
        body: JSON.stringify({})
    })
    .then(resp => resp.json())
    .catch(() => {});
};

function GetParentResourceName() {
    return window.GetParentResourceName ? window.GetParentResourceName() : 'orca_chat';
}
