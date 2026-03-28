/* -------------------------------------------------------------------
   ORCA CHAT v4.1: MOTOR DE MENSAGENS & HANDSHAKE PLATINUM
   ------------------------------------------------------------------- */

const resourceName = window.GetParentResourceName ? window.GetParentResourceName() : 'orca_chat';
let currentChannel = 'local';

$(document).ready(function() {
    document.addEventListener('keyup', (e) => {
        if (e.key === "Escape") closeChat();
    });

    const inputChat = document.getElementById('chat-input');
    if (inputChat) {
        inputChat.addEventListener('keyup', (e) => {
            if (e.key === 'Enter') sendMessage();
        });
    }

    window.selectChannel = function(element, chan) {
        $('.chan-btn').removeClass('active');
        $(element).addClass('active');
        currentChannel = chan;
        $('#chat-input').attr('placeholder', `O QUE VOCÊ ESTÁ PENSANDO EM ${chan.toUpperCase()}?`);
        $('#chat-input').focus();
    };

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
            showAlertMessage(item);
        }
    });
});

function addMessageToFeed(data) {
    const list = $('#message-list');
    const channelClass = `msg-${data.channel}`; 
    const channelTag = data.channel.toUpperCase();

    const html = `
        <div class="msg-block ${channelClass}">
            <b>[${channelTag}]</b> 
            <span style="opacity: 0.6; margin-right: 5px;">#${data.user_id || '0'}</span> 
            <span style="font-weight: 600;">${data.sender}:</span> 
            <span style="margin-left: 6px;">${data.msg}</span>
        </div>
    `;

    list.append(html);
    list.scrollTop(list.prop("scrollHeight"));
    if (list.children().length > 50) list.children().first().remove();
}

const sendMessage = () => {
    const input = document.getElementById('chat-input');
    if (!input) return;

    const msg = input.value.trim();
    if (msg.length > 0) {
        fetch(`https://${resourceName}/sendMessage`, {
            method: 'POST',
            body: JSON.stringify({ channel: currentChannel || 'local', message: msg })
        }).catch(() => {});
        input.value = ''; 
    }
    closeChat();
};

function closeChat() {
    $('#chat-root').removeClass('active').addClass('pointer-events-none opacity-0');
    fetch(`https://${resourceName}/closeChat`, {
        method: 'POST',
        body: JSON.stringify({})
    }).catch(() => {});
}

function showAlertMessage(d) {
    const id = 'alert-' + Math.floor(Math.random() * 10000);
    
    // Injeção Nexus v4.5: Estrutura purificada
    const htmlElement = `
        <div class="alert-staff" id="${id}">
            <div class="staff-icon">
                <i data-lucide="bell-ring"></i>
            </div>
            <div class="staff-content">
                <div class="staff-title">Aviso ao servidor: <b>ORCA RP</b></div>
                <div class="staff-message">${d.message}</div>
            </div>
        </div>`;

    const layer = $('#alert-layer');
    if (layer.children().length > 3) layer.children().first().remove();

    layer.append(htmlElement);
    if (window.lucide) window.lucide.createIcons();
    
    setTimeout(() => { 
        $(`#${id}`).fadeOut(1000, function() { $(this).remove(); }); 
    }, 10000);
}
