namespace DroosOnline.API.Entities
{
    public class User
    {

        public int Id { get; set; }

        public string FullName { get; set; }

        public string Email { get; set; }

        public string PasswordHash { get; set; }

        public string PhoneNumber { get; set; }

        public string? ProfileImage { get; set; }

        public bool IsActive { get; set; }

        public bool EmailConfirmed { get; set; }

        public DateTime CreatedAt { get; set; }

        public DateTime? UpdatedAt { get; set; }


        public ICollection<UserRole> UserRoles { get; set; }


    }
}
