fx_version 'cerulean'
game 'gta5'

author 'Orca RP (Antigravity)'
description 'Orca Chat v3.0 Elite (Platinum Handshake Edition)'
version '3.0.0'

lua54 'yes'

ui_page 'html/index.html'

files {
    'html/index.html',
    'html/style.css',
    'html/script.js'
}

client_scripts {
    '@vrp/lib/utils.lua', -- 🛡️ Suporte a Proxy/Tunnel no Client
    'client.lua'
}

server_scripts {
    '@vrp/lib/utils.lua', -- 🛡️ Suporte ao vRP.getInterface e module()
    'server.lua'
}

dependency 'vrp'
