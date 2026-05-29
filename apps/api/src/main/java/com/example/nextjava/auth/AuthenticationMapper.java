package com.example.nextjava.auth;

import java.time.Instant;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

@Mapper
public interface AuthenticationMapper {
    @Insert("""
            INSERT INTO authentications (
              user_id,
              access_token_hash,
              refresh_token_hash,
              access_token_expires_at,
              refresh_token_expires_at
            )
            VALUES (
              #{userId},
              #{accessTokenHash},
              #{refreshTokenHash},
              #{accessTokenExpiresAt},
              #{refreshTokenExpiresAt}
            )
            """)
    void create(
            @Param("userId") long userId,
            @Param("accessTokenHash") String accessTokenHash,
            @Param("refreshTokenHash") String refreshTokenHash,
            @Param("accessTokenExpiresAt") Instant accessTokenExpiresAt,
            @Param("refreshTokenExpiresAt") Instant refreshTokenExpiresAt);

    @Select("""
            SELECT EXISTS (
              SELECT 1
              FROM authentications
              WHERE access_token_hash = #{accessTokenHash}
                AND access_token_expires_at > NOW()
                AND revoked_at IS NULL
            )
            """)
    boolean hasActiveAccessToken(@Param("accessTokenHash") String accessTokenHash);

    @Select("""
            SELECT user_id
            FROM authentications
            WHERE refresh_token_hash = #{refreshTokenHash}
              AND refresh_token_expires_at > NOW()
              AND revoked_at IS NULL
            """)
    Long findUserIdByActiveRefreshToken(@Param("refreshTokenHash") String refreshTokenHash);

    @Update("""
            UPDATE authentications
            SET revoked_at = NOW(),
                updated_at = NOW()
            WHERE refresh_token_hash = #{refreshTokenHash}
              AND revoked_at IS NULL
            """)
    void revokeByRefreshTokenHash(@Param("refreshTokenHash") String refreshTokenHash);
}
