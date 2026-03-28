local chatOpen = false

-- Registro de comando e KeyMapping (Melhor para performance)
RegisterKeyMapping('orca_chat_toggle', 'Abrir Chat Orca', 'keyboard', 'T')

RegisterCommand('orca_chat_toggle', function()
    if not chatOpen then
        chatOpen = true
        SetNuiFocus(true, true)
        SendNUIMessage({ action = "openChat" })
    end
end)

-- Receber Mensagem e Filtrar Distância Local
RegisterNetEvent("orca_chat:receiveMessage")
AddEventHandler("orca_chat:receiveMessage", function(data)
    local playerPed = PlayerPedId()
    local playerCoords = GetEntityCoords(playerPed)

    if data.channel == "local" then
        local dist = #(playerCoords - data.coords)
        if dist > 25.0 then return end -- Filtro real de distância (25 metros)
    end

    SendNUIMessage({ action = "addMessage", data = data })
end)

-- Receber Anúncio Global
RegisterNetEvent("orca_chat:announce")
AddEventHandler("orca_chat:announce", function(type, msg, sender)
    SendNUIMessage({ action = "showAlert", type = type, message = msg, sender = sender })
end)

-- [ HANDSHAKE v3.0 PLATINUM - NUI CALLBACKS ]

-- 🛡️ Destravamento de Focus (Escape/Fechar)
RegisterNUICallback("closeChat", function(data, cb)
    SetNuiFocus(false, false)           -- Libera mouse e teclado
    SetNuiFocusKeepInput(false)         -- Desativa entrada residual
    chatOpen = false                    -- Reseta o estado local
    cb("ok")                             -- Resposta obrigatória ao Handshake
end)

-- 🛡️ Recebimento e Roteamento de Mensagem
RegisterNUICallback("sendMessage", function(data, cb)
    if data and data.message and #data.message > 0 then
        -- Encaminha para o server.lua com canal ativo
        TriggerServerEvent("orca_chat:sendMessage", data.channel, data.message)
    end
    cb("ok")                             -- Resposta obrigatória ao Handshake
end)
