package com.smartbiz.pos.identity;

import java.util.UUID;

public record SessionUser(UUID sessionId, UUID userId, String email) { }
