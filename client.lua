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

-- [ STABILIZATION v3.2 PLATINUM: NUI FOCUS RECOVERY ]

-- 🛡️ Prioridade Máxima: Destravar o Personagem
RegisterNUICallback("closeChat", function(data, cb)
    SetNuiFocus(false, false)           -- Executado imediatamente (Garantia de Focus)
    SetNuiFocusKeepInput(false)         
    chatOpen = false                    
    cb("ok")                            -- Encerra a requisição pendente no JS
end)

-- 🛡️ Recebimento e Roteamento de Mensagem
RegisterNUICallback("sendMessage", function(data, cb)
    if data and data.message and #data.message > 0 then
        -- [ REPAIR v4.4 PLATINUM: NATIVE COMMAND INTERCEPTOR ]
        if string.sub(data.message, 1, 1) == "/" then
            ExecuteCommand(string.sub(data.message, 2)) -- Executa sem a barra no jogo
        else
            -- 🛰️ Envio para o Roteador vRP
            TriggerServerEvent("orca_chat:sendMessage", data.channel, data.message)
        end
    end
    cb("ok") -- Handshake OBRIGATÓRIO (Destravamento de Focus)
end)
