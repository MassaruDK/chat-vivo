local Tunnel = module("vrp", "lib/Tunnel")
local Proxy = module("vrp", "lib/Proxy")
vRP = Proxy.getInterface("vRP")

-- [ Roteamento do Orca Chat v1.0 ]
RegisterNetEvent("orca_chat:sendMessage")
AddEventHandler("orca_chat:sendMessage", function(channel, message)
    local source = source
    local user_id = vRP.getUserId(source)
    if not user_id then return end

    local identity = vRP.getUserIdentity(user_id)
    local playerName = identity.name .. " " .. identity.firstname
    
    -- Config de Canais e Permissões
    local channels = {
        ["global"] = nil,
        ["local"] = nil,
        ["staff"] = "staff.permissao",
        ["policia"] = "policia.permissao",
        ["ems"] = "ems.permissao",
        ["mecanico"] = "mecanico.permissao"
    }

    -- Validação de Segurança
    if channels[channel] and not vRP.hasPermission(user_id, channels[channel]) then
        TriggerClientEvent("Notify", source, "negado", "Você não tem permissão para este canal.", 5000)
        return
    end

    -- Prevenção de Spam (Opcional - ToDo)
    if #message < 1 or #message > 200 then return end

    local chatData = {
        channel = channel,
        sender = playerName,
        user_id = user_id,
        msg = message,
        coords = GetEntityCoords(GetPlayerPed(source)),
        isStaff = vRP.hasPermission(user_id, "staff.permissao")
    }

    -- Roteamento Físico
    if channel == "global" or channel == "local" then
        TriggerClientEvent("orca_chat:receiveMessage", -1, chatData)
    elseif channel == "staff" then
        if vRP.hasPermission(user_id, "staff.permissao") then
            -- [ REPAIR v4.2 PLATINUM: STAFF ROUTING ENGINE ]
            local players = vRP.getUsersByPermission("staff.permissao")
            for user_id_staff, _ in pairs(players) do
                local pSource = vRP.getUserSource(parseInt(user_id_staff))
                if pSource then
                    TriggerClientEvent("orca_chat:addMessage", pSource, {
                        channel = "staff", 
                        sender = playerName, 
                        msg = message, 
                        user_id = user_id 
                    })
                end
            end
        end
    -- Roteamento de Permissão (v4.4 Fix)
    else
        local players = vRP.getUsersByPermission(channels[channel])
        for user_id_target, _ in pairs(players) do
            -- 🛠️ FIX: Converte UserID em Source ID (sessão ativa)
            local pSource = vRP.getUserSource(tonumber(user_id_target))
            if pSource then
                TriggerClientEvent("orca_chat:receiveMessage", pSource, chatData)
            end
        end
    end
    
    -- Log Audit
    print(("[Orca Chat] [%s] [%s] %s: %s"):format(channel:upper(), user_id, playerName, message))
end)

-- [/AVISO STAFF] - Réplica Image NEXUS
RegisterCommand("aviso", function(source, args, rawCommand)
    local user_id = vRP.getUserId(source)
    if vRP.hasPermission(user_id, "staff.permissao") then
        local message = rawCommand:sub(7)
        if message and #message > 0 then
            TriggerClientEvent("orca_chat:announce", -1, "staff", message)
        end
    else
        TriggerClientEvent("Notify", source, "negado", "Acesso restrito à STAFF.")
    end
end)

-- [/PD ANÚNCIO] - Réplica Image POLÍCIA
RegisterCommand("pd", function(source, args, rawCommand)
    local user_id = vRP.getUserId(source)
    if vRP.hasPermission(user_id, "policia.permissao") then
        local message = rawCommand:sub(4)
        local identity = vRP.getUserIdentity(user_id)
        local officerName = (identity.name .. " " .. identity.firstname):upper()
        if message and #message > 0 then
            TriggerClientEvent("orca_chat:announce", -1, "police", message, officerName)
        end
    else
        TriggerClientEvent("Notify", source, "negado", "Acesso restrito à POLÍCIA.")
    end
end)
