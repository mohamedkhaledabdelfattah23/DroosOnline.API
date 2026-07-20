namespace DroosOnline.API.Entities
{
    public class Role
    {

        public int Id { get; set; }

        public string Name { get; set; }

        public DateTime CreatedAt { get; set; }


        public ICollection<UserRole> UserRoles { get; set; }


    }
}
