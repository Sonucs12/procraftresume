const Footer = () => {
  return (
    <footer className="bg-muted text-muted-foreground py-6 text-center">
      <div className="container mx-auto px-4">
        <p>&copy; {new Date().getFullYear()} ProCraft Resume. All rights reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;
