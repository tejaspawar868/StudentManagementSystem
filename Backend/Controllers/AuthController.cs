using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using StudentManagementSystem.DTOs;
using StudentManagementSystem.Interfaces;
using StudentManagementSystem.Models;

namespace StudentManagementSystem.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly IUserRepository _userRepository;
        private readonly IJwtService _jwtService;
        private readonly ILogger<AuthController> _logger;

        public AuthController(
            IUserRepository userRepository,
            IJwtService jwtService,
            ILogger<AuthController> logger)
        {
            _userRepository = userRepository;
            _jwtService = jwtService;
            _logger = logger;
        }

        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterDto registerDto)
        {
            try
            {
                if (!ModelState.IsValid)
                    return BadRequest(ApiResponse<object>.Fail("Invalid data",
                        ModelState.Values.SelectMany(v => v.Errors).Select(e => e.ErrorMessage).ToList()));

                // Check if user exists
                if (await _userRepository.UserExistsAsync(registerDto.Username))
                    return BadRequest(ApiResponse<object>.Fail("Username already exists"));

                if (await _userRepository.GetByEmailAsync(registerDto.Email) != null)
                    return BadRequest(ApiResponse<object>.Fail("Email already exists"));

                // Create user - FIXED BCrypt usage
                var user = new User
                {
                    Username = registerDto.Username,
                    Email = registerDto.Email,
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword(registerDto.Password),
                    Role = "User"
                };

                var createdUser = await _userRepository.CreateAsync(user);
                _logger.LogInformation("New user registered: {Username}", createdUser.Username);

                // Generate token
                var token = _jwtService.GenerateToken(createdUser);

                var response = new AuthResponseDto
                {
                    Token = token,
                    Username = createdUser.Username,
                    Email = createdUser.Email,
                    Role = createdUser.Role ?? "User",
                    ExpiresAt = DateTime.UtcNow.AddHours(1)
                };

                return Ok(ApiResponse<AuthResponseDto>.Ok(response, "Registration successful"));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error during registration");
                return StatusCode(500, ApiResponse<object>.Fail("An error occurred during registration"));
            }
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginDto loginDto)
        {
            try
            {
                if (!ModelState.IsValid)
                    return BadRequest(ApiResponse<object>.Fail("Invalid data"));

                var user = await _userRepository.GetByUsernameAsync(loginDto.Username);
                _logger.LogInformation("User object: {@User}", user);

                // FIXED BCrypt verification
                if (user == null || !BCrypt.Net.BCrypt.Verify(loginDto.Password, user.PasswordHash))
                    return Unauthorized(ApiResponse<object>.Fail("Invalid username or password"));

                var token = _jwtService.GenerateToken(user);
              

                var response = new AuthResponseDto
                {
                    Token = token,
                    Username = user.Username,
                    Email = user.Email,
                    Role = user.Role ?? "User",
                    ExpiresAt = DateTime.UtcNow.AddHours(1)
                };

                return Ok(ApiResponse<AuthResponseDto>.Ok(response, "Login successful"));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error during login");
                return StatusCode(500, ApiResponse<object>.Fail("An error occurred during login"));
            }
        }
    }
}