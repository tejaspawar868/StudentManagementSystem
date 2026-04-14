using StudentManagementSystem.Models;

namespace StudentManagementSystem.Interfaces
{
    public interface IJwtService
    {
        string GenerateToken(User user);
        bool ValidateToken(string token);
    }
}
