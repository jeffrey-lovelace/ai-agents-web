using System.Security.Cryptography;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Options;

namespace AiAgentsWeb.Agents.TestPage;

/// <summary>The password of a test page, made by us and stored only as a salted PBKDF2 hash.</summary>
public static class TestPassword
{
    private const int Length = 20;

    // Format marker, algorithm, iterations and salt size, then a salt of 16 bytes and a key of 32.
    private const int HashBytes = 61;
    private const byte HashFormat = 0x01;

    // Without the characters that are confused when read aloud or copied by hand.
    private const string Characters = "abcdefghjkmnpqrstuvwxyz23456789";

    // OWASP's count for PBKDF2 with SHA-512, which is what this hasher uses.
    private static readonly PasswordHasher<object> Hasher =
        new(Options.Create(new PasswordHasherOptions { IterationCount = 210_000 }));

    private static readonly object NoUser = new();

    public static string New() => RandomNumberGenerator.GetString(Characters, Length);

    public static string Hash(string password) => Hasher.HashPassword(NoUser, password);

    public static bool Matches(string hash, string password) =>
        Hasher.VerifyHashedPassword(NoUser, hash, password) != PasswordVerificationResult.Failed;

    public static bool IsHash(string? text)
    {
        Span<byte> bytes = stackalloc byte[HashBytes];
        return Convert.TryFromBase64String(text ?? "", bytes, out var written) && written == HashBytes && bytes[0] == HashFormat;
    }
}
