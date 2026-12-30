import java.io.File;
import java.util.*;
import javax.xml.XMLConstants;
import javax.xml.parsers.DocumentBuilderFactory;
import javax.xml.transform.stream.StreamSource;
import javax.xml.validation.*;
import org.w3c.dom.*;
import org.xml.sax.*;

/** Uso: java Validar.java <instance.xsd> <archivo.xml>... Sale con 1 si algún archivo falla. */
public class Validar {
  static final String R = "ddi:reusable:3_3";

  public static void main(String[] args) throws Exception {
    SchemaFactory f = SchemaFactory.newInstance(XMLConstants.W3C_XML_SCHEMA_NS_URI);
    f.setProperty(XMLConstants.ACCESS_EXTERNAL_SCHEMA, "file"); // sin red
    f.setProperty(XMLConstants.ACCESS_EXTERNAL_DTD, "file"); // el XSD usa entidades .ent locales
    Schema esquema = f.newSchema(new File(args[0]));
    boolean ok = true;
    for (int i = 1; i < args.length; i++) {
      List<String> errores = new ArrayList<>();
      Validator v = esquema.newValidator();
      v.setErrorHandler(new ErrorHandler() {
        public void warning(SAXParseException e) { errores.add(texto(e)); }
        public void error(SAXParseException e) { errores.add(texto(e)); }
        public void fatalError(SAXParseException e) throws SAXException { throw e; }
      });
      try {
        v.validate(new StreamSource(new File(args[i])));
        errores.addAll(referenciasRotas(new File(args[i])));
      } catch (SAXParseException e) { errores.add(texto(e)); }
      System.out.println((errores.isEmpty() ? "VALIDO   " : "INVALIDO ") + args[i]);
      errores.forEach(e -> System.out.println("  " + e));
      ok &= errores.isEmpty();
    }
    System.exit(ok ? 0 : 1);
  }

  static String texto(SAXParseException e) { return "linea " + e.getLineNumber() + ": " + e.getMessage(); }

  /** El XSD no comprueba que una referencia apunte a algo que existe en el archivo. */
  static List<String> referenciasRotas(File archivo) throws Exception {
    DocumentBuilderFactory f = DocumentBuilderFactory.newInstance();
    f.setNamespaceAware(true);
    f.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true);
    NodeList ids = f.newDocumentBuilder().parse(archivo).getElementsByTagNameNS(R, "ID");
    Set<String> objetos = new HashSet<>();
    Map<String, String> referencias = new LinkedHashMap<>();
    for (int i = 0; i < ids.getLength(); i++) {
      Element dueno = (Element) ids.item(i).getParentNode();
      String tipo = hijo(dueno, "TypeOfObject");
      String clave = hijo(dueno, "Agency") + ":" + hijo(dueno, "ID") + ":" + hijo(dueno, "Version");
      if (tipo == null) { if (!objetos.add(dueno.getLocalName() + " " + clave)) return List.of("identificador repetido: " + clave); }
      else referencias.put(tipo + " " + clave, dueno.getNodeName());
    }
    List<String> rotas = new ArrayList<>();
    referencias.forEach((r, e) -> { if (!objetos.contains(r)) rotas.add("referencia rota en " + e + ": " + r); });
    return rotas;
  }

  static String hijo(Element e, String nombre) {
    for (Node n = e.getFirstChild(); n != null; n = n.getNextSibling())
      if (nombre.equals(n.getLocalName()) && R.equals(n.getNamespaceURI())) return n.getTextContent();
    return null;
  }
}
