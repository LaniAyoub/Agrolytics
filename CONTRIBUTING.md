# Contributing to AgroPulse

Thank you for considering contributing to AgroPulse! We welcome contributions from everyone.

## 🤝 How to Contribute

### Reporting Bugs

If you find a bug, please create an issue with:
- Clear title and description
- Steps to reproduce
- Expected vs actual behavior
- Screenshots (if applicable)
- Your environment (OS, Python version, Node.js version)

### Suggesting Features

We love feature suggestions! Please create an issue with:
- Clear description of the feature
- Use cases and benefits
- Any implementation ideas

### Pull Requests

1. **Fork the repository**
2. **Create a feature branch**
   ```bash
   git checkout -b feature/YourFeatureName
   ```
3. **Make your changes**
4. **Test your changes thoroughly**
5. **Commit with clear messages**
   ```bash
   git commit -m "Add feature: description of what you added"
   ```
6. **Push to your fork**
   ```bash
   git push origin feature/YourFeatureName
   ```
7. **Create a Pull Request**

## 📝 Coding Standards

### Python
- Follow [PEP 8](https://www.python.org/dev/peps/pep-0008/)
- Use meaningful variable names
- Add docstrings to functions and classes
- Keep functions small and focused
- Use type hints where possible

```python
def calculate_disease_risk(temperature: float, humidity: float) -> str:
    """
    Calculate disease risk based on environmental conditions.
    
    Args:
        temperature: Temperature in Celsius
        humidity: Relative humidity percentage
        
    Returns:
        Risk level: 'low', 'medium', or 'high'
    """
    # Implementation here
```

### JavaScript/React
- Use ES6+ features
- Follow the existing code style
- Use functional components with hooks
- Keep components small and reusable
- Use meaningful component and variable names

```javascript
// Good
const FarmerDashboard = ({ userId, farmData }) => {
  const [alerts, setAlerts] = useState([]);
  
  useEffect(() => {
    fetchAlerts(userId);
  }, [userId]);
  
  return <div>...</div>;
};

// Bad
const comp = (props) => {
  let x = [];
  return <div>...</div>;
};
```

### Git Commits
- Use present tense ("Add feature" not "Added feature")
- Use imperative mood ("Move cursor to..." not "Moves cursor to...")
- Limit first line to 72 characters
- Reference issues and pull requests

```
Add disease detection for tomato plants

- Implement fungal infection detection
- Add temperature/humidity thresholds
- Update database schema
- Fixes #123
```

## 🧪 Testing

### Python Tests
```bash
# Run all tests
pytest

# Run with coverage
pytest --cov=src tests/

# Run specific test
pytest tests/test_disease_detection.py
```

### JavaScript Tests
```bash
# Backend tests
cd dashboard
npm test

# Frontend tests
cd dashboard/client
npm test
```

## 📚 Documentation

- Update README.md if you change functionality
- Add comments for complex logic
- Update API documentation for new endpoints
- Include JSDoc comments for functions

## 🔍 Code Review Process

1. All submissions require review
2. Reviewers will check:
   - Code quality and style
   - Test coverage
   - Documentation
   - Performance impact
3. Address feedback promptly
4. Once approved, maintainers will merge

## 🌟 Recognition

Contributors will be:
- Listed in the README.md
- Mentioned in release notes
- Thanked in commit messages

## 📞 Questions?

- Open an issue for questions
- Join our discussions
- Contact maintainers

## 📄 License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

Thank you for making AgroPulse better! 🌾
