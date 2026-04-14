using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using StudentManagementSystem.DTOs;
using StudentManagementSystem.Interfaces;
using StudentManagementSystem.Models;

namespace StudentManagementSystem.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class StudentsController : ControllerBase
    {
        private readonly IStudentRepository _studentRepository;
        private readonly ILogger<StudentsController> _logger;

        public StudentsController(IStudentRepository studentRepository, ILogger<StudentsController> logger)
        {
            _studentRepository = studentRepository;
            _logger = logger;
        }

        [HttpGet]
        [Authorize(Roles = "Admin,User")]
        public async Task<IActionResult> GetAllStudents()
        {
            try
            {
                var students = await _studentRepository.GetAllAsync();
                var studentDtos = students.Select(s => new StudentDto
                {
                    Id = s.Id,
                    Name = s.Name,
                    Email = s.Email,
                    Age = s.Age,
                    Course = s.Course,
                    CreatedDate = s.CreateDateFormated ?? s.CreatedDate.ToString("yyyy-MM-dd HH:mm:ss")
                });

                _logger.LogInformation("Retrieved {Count} students", students.Count());
                return Ok(ApiResponse<IEnumerable<StudentDto>>.Ok(studentDtos, "Students retrieved successfully"));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting all students");
                return StatusCode(500, ApiResponse<object>.Fail("An error occurred while retrieving students"));
            }
        }

        [HttpGet("{id}")]
        [Authorize(Roles = "Admin,User")]
        public async Task<IActionResult> GetStudentById(int id)
        {
            try
            {
                var student = await _studentRepository.GetByIdAsync(id);
                if (student == null)
                    return NotFound(ApiResponse<object>.Fail($"Student with ID {id} not found"));

                var studentDto = new StudentDto
                {
                    Id = student.Id,
                    Name = student.Name,
                    Email = student.Email,
                    Age = student.Age,
                    Course = student.Course,
                    CreatedDate = student.CreateDateFormated ?? student.CreatedDate.ToString("yyyy-MM-dd HH:mm:ss")
                };

                return Ok(ApiResponse<StudentDto>.Ok(studentDto, "Student retrieved successfully"));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting student by id: {Id}", id);
                return StatusCode(500, ApiResponse<object>.Fail("An error occurred while retrieving the student"));
            }
        }

        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> CreateStudent([FromBody] CreateStudentDto createDto)
        {
            try
            {
                if (!ModelState.IsValid)
                    return BadRequest(ApiResponse<object>.Fail("Invalid data",
                        ModelState.Values.SelectMany(v => v.Errors).Select(e => e.ErrorMessage).ToList()));

                // Check if email exists
                if (await _studentRepository.EmailExistsAsync(createDto.Email))
                    return Conflict(ApiResponse<object>.Fail($"Student with email {createDto.Email} already exists"));

                var student = new Student
                {
                    Name = createDto.Name,
                    Email = createDto.Email,
                    Age = createDto.Age,
                    Course = createDto.Course,
                    CreatedDate = DateTime.UtcNow
                };

                var createdStudent = await _studentRepository.CreateAsync(student);
                _logger.LogInformation("Created new student: {Name} (ID: {Id})", createdStudent.Name, createdStudent.Id);

                return CreatedAtAction(nameof(GetStudentById), new { id = createdStudent.Id },
                    ApiResponse<StudentDto>.Ok(new StudentDto
                    {
                        Id = createdStudent.Id,
                        Name = createdStudent.Name,
                        Email = createdStudent.Email,
                        Age = createdStudent.Age,
                        Course = createdStudent.Course,
                        CreatedDate = createdStudent.CreateDateFormated ?? createdStudent.CreatedDate.ToString("yyyy-MM-dd HH:mm:ss")
                    }, "Student created successfully"));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error creating student");
                return StatusCode(500, ApiResponse<object>.Fail("An error occurred while creating the student"));
            }
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateStudent(int id, [FromBody] UpdateStudentDto updateDto)
        {
            try
            {
                var existingStudent = await _studentRepository.GetByIdAsync(id);
                if (existingStudent == null)
                    return NotFound(ApiResponse<object>.Fail($"Student with ID {id} not found"));

                // Update only provided fields
                if (!string.IsNullOrEmpty(updateDto.Name))
                    existingStudent.Name = updateDto.Name;

                if (!string.IsNullOrEmpty(updateDto.Email))
                {
                    if (await _studentRepository.EmailExistsAsync(updateDto.Email, id))
                        return Conflict(ApiResponse<object>.Fail($"Student with email {updateDto.Email} already exists"));
                    existingStudent.Email = updateDto.Email;
                }

                if (updateDto.Age.HasValue)
                    existingStudent.Age = updateDto.Age.Value;

                if (!string.IsNullOrEmpty(updateDto.Course))
                    existingStudent.Course = updateDto.Course;

                var updatedStudent = await _studentRepository.UpdateAsync(id, existingStudent);
                _logger.LogInformation("Updated student: {Name} (ID: {Id})", updatedStudent?.Name, id);

                return Ok(ApiResponse<StudentDto>.Ok(new StudentDto
                {
                    Id = updatedStudent!.Id,
                    Name = updatedStudent.Name,
                    Email = updatedStudent.Email,
                    Age = updatedStudent.Age,
                    Course = updatedStudent.Course,
                    CreatedDate = updatedStudent.CreateDateFormated ?? updatedStudent.CreatedDate.ToString("yyyy-MM-dd HH:mm:ss")
                }, "Student updated successfully"));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error updating student: {Id}", id);
                return StatusCode(500, ApiResponse<object>.Fail("An error occurred while updating the student"));
            }
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeleteStudent(int id)
        {
            try
            {
                var deleted = await _studentRepository.DeleteAsync(id);
                if (!deleted)
                    return NotFound(ApiResponse<object>.Fail($"Student with ID {id} not found"));

                _logger.LogInformation("Deleted student with ID: {Id}", id);
                return Ok(ApiResponse<object>.Ok(null, "Student deleted successfully"));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error deleting student: {Id}", id);
                return StatusCode(500, ApiResponse<object>.Fail("An error occurred while deleting the student"));
            }
        }
    }
}