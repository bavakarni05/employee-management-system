package com.example.backend.DTO;


public class authTokens {

    private String accessToken;
    private String refreshToken;

    public authTokens(String accessToken, String refreshToken) {
        this.accessToken = accessToken;
        this.refreshToken = refreshToken;
    }

    public String getAccessToken() {
        return accessToken;
    }

    public String getRefreshToken() {
        return refreshToken;
    }
}
