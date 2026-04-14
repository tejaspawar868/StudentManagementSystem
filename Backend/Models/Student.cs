using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace StudentManagementSystem.Models
{
    public class Student
    {
        [Key]
        public int Id { get; set; } 

        public string Name { get; set; } = string.Empty;

        [Required]
        [EmailAddress]
        [MaxLength(100)]
        public string Email { get; set; } = string.Empty;

        [Required]
        [Range(16,100)]

        public int Age { get; set; }

        [Required]
        [MaxLength(100)]
        public string Course { get; set; } = string.Empty;   

        public DateTime CreatedDate { get; set; } = DateTime.UtcNow;

        [NotMapped]
        public string? CreateDateFormated => CreatedDate.ToString("yyyy-MM-dd HH:mm:ss"); 

    }
}
